package actions

import (
	"net/http"

	"github.com/gobuffalo/buffalo"
	"github.com/gobuffalo/envy"
	"github.com/gobuffalo/mw-csrf"
	"github.com/gobuffalo/mw-i18n/v2"
	"github.com/gobuffalo/mw-paramlogger"
	// Webpack import is REMOVED
)

var ENV = envy.Get("GO_ENV", "development")
var app *buffalo.App
var T *i18n.Translator

func App() *buffalo.App {
	if app == nil {
		app = buffalo.New(buffalo.Options{
			Env:         ENV,
			SessionName: "_hr_automation_session",
		})

		app.Use(paramlogger.ParameterLogger)
		app.Use(csrf.New)
		app.Use(T.Middleware())
		
		// Webpack Middleware is REMOVED

		// --- Custom Routes ---
		app.ServeFiles("/files", http.Dir("./storage"))
		app.POST("/api/generate-doc", GenerateDocument)
		app.GET("/", HomeHandler)
	}

	return app
}