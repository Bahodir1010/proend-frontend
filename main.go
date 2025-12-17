package main

import (
	"log"
	"proend/actions" // <<< Make sure 'proend' matches your go.mod module name
)

func main() {
	// Grab the App definition from actions/app.go
	app := actions.App()

	// Start the server
	if err := app.Serve(); err != nil {
		log.Fatal(err)
	}
}