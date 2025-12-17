package actions

import (
	"fmt"
	"net/http"
	"time"

	"github.com/gobuffalo/buffalo"
	"github.com/gobuffalo/buffalo/render"
	"github.com/gobuffalo/uuid"
	"github.com/nguyenthenguyen/docx"
)

// DocRequest defines the data from the frontend
type DocRequest struct {
	FIO      string `json:"fio"`
	Salary   string `json:"salary"`
	Position string `json:"position"`
	Type     string `json:"type"`
}

// GenerateDocument creates the new file
func GenerateDocument(c buffalo.Context) error {
	// 1. Read Data
	req := &DocRequest{}
	if err := c.Bind(req); err != nil {
		return c.Error(http.StatusBadRequest, err)
	}

	// 2. Setup Paths
	templateFile := "hiring.docx"
	inputPath := "./storage/templates/" + templateFile

	newID, _ := uuid.NewV4()
	outputName := fmt.Sprintf("generated_%s.docx", newID.String())
	outputPath := "./storage/generated/" + outputName

	// 3. Open the File
	reader, err := docx.ReadDocxFile(inputPath)
	if err != nil {
		return c.Error(http.StatusInternalServerError, fmt.Errorf("Template error: %v", err))
	}
	defer reader.Close()

	doc := reader.Editable()

	// 4. Replace Text
	doc.Replace("{fio}", req.FIO, -1)
	doc.Replace("{salary}", req.Salary, -1)
	doc.Replace("{position}", req.Position, -1)
	doc.Replace("{date}", time.Now().Format("02.01.2006"), -1)

	// 5. Save File
	if err := doc.WriteToFile(outputPath); err != nil {
		return c.Error(http.StatusInternalServerError, fmt.Errorf("Save error: %v", err))
	}

	// 6. Respond
	response := map[string]string{
		"url": "http://localhost:3000/files/generated/" + outputName,
		"key": newID.String(),
	}
	
	// Create a JSON renderer on the fly to avoid setup issues
	return c.Render(http.StatusOK, render.New(render.Options{}).JSON(response))
}

// HomeHandler serves the basic HTML page
// FIXED: We handle the return values of Write() correctly now
func HomeHandler(c buffalo.Context) error {
	_, err := c.Response().Write([]byte("<h1>Server is Running. Use the Frontend to generate docs.</h1>"))
	return err
}