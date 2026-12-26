package views

import (
	"encoding/json"
	"fmt"
	"io/fs"
)

const MANIFEST_FILE = "static.manifest.json"

// Set by LoadManifest before the server starts.
var static staticStore

type manifest map[string]string

func readManifest(dir fs.FS) (manifest, error) {
	raw, err := fs.ReadFile(dir, MANIFEST_FILE)
	if err != nil {
		return nil, fmt.Errorf("static asset manifest: %w", err)
	}

	var m manifest
	if err := json.Unmarshal(raw, &m); err != nil {
		return nil, fmt.Errorf("static asset manifest: %w", err)
	}
	return m, nil
}

// StaticFile maps a path under web/static to its hashed public URL.
func StaticFile(src string) (string, error) {
	m, err := static.manifest()
	if err != nil {
		return "", err
	}

	out, ok := m[src]
	if !ok {
		return "", fmt.Errorf("static asset %q is not in the manifest", src)
	}
	return "/static/" + out, nil
}
