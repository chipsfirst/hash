package main

import (
	_ "embed"
	"net/url"
	"os"
	"os/exec"
	"path/filepath"
)

//go:embed tiho.html
var embedded []byte

func main() {
	exe, err := os.Executable()
	if err != nil {
		return
	}
	dir := filepath.Dir(exe)
	html := filepath.Join(dir, "tiho.html")
	if _, err := os.Stat(html); err != nil {
		_ = os.WriteFile(html, embedded, 0644)
	}

	page := url.URL{Scheme: "file", Path: "/" + filepath.ToSlash(html)}
	target := page.String()

	if edge := findEdge(); edge != "" {
		cmd := exec.Command(
			edge,
			"--app="+target,
			"--window-size=1200,820",
			"--allow-file-access-from-files",
		)
		if err := cmd.Start(); err == nil {
			return
		}
	}

	_ = exec.Command("rundll32", "url.dll,FileProtocolHandler", target).Start()
}

func findEdge() string {
	roots := []string{
		os.Getenv("ProgramFiles(x86)"),
		os.Getenv("ProgramFiles"),
		os.Getenv("ProgramW6432"),
		os.Getenv("LocalAppData"),
	}
	for _, root := range roots {
		if root == "" {
			continue
		}
		path := filepath.Join(root, "Microsoft", "Edge", "Application", "msedge.exe")
		if info, err := os.Stat(path); err == nil && !info.IsDir() {
			return path
		}
	}
	return ""
}
