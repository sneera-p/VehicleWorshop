package app

import (
	"context"
	"errors"
	"io/fs"
	"log/slog"
	"net"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"
	"vwork/web/app/controllers"
	"vwork/web/app/middleware"
	"vwork/web/views"
)

func CreateServer(port string, static fs.FS) (*http.Server, error) {
	mux := http.NewServeMux()

	// register static files
	if err := views.LoadManifest(static); err != nil {
		return nil, err
	}
	mux.Handle("GET /static/", http.StripPrefix("/static/", http.FileServerFS(static)))

	// register infrastructure (Databases, Cache, Filestore)

	// register module facades (CustomerVehicle, Indentity, Job)

	// register middleware
	logger := middleware.Logger()
	csrfprotect := middleware.CsrfProtect()

	// register controllers
	controllers.RegisterSysController(mux, controllers.SysDeps{
		Logger:      logger,
		CsrfProtect: csrfprotect,
	})

	controllers.RegisterCustomerController(
		mux,
		controllers.CustomerDeps{
			Logger:      logger,
			CsrfProtect: csrfprotect,
		},
	)

	return &http.Server{
		Addr:              net.JoinHostPort("", port),
		Handler:           mux,
		ReadHeaderTimeout: 5 * time.Second,
		IdleTimeout:       60 * time.Second,
		MaxHeaderBytes:    1 << 20,
	}, nil
}

func RunServer(ctx context.Context, server *http.Server) error {
	errchan := make(chan error, 1)
	defer close(errchan)

	// listen for termination signals
	stop := make(chan os.Signal, 1)
	signal.Notify(stop, syscall.SIGINT, syscall.SIGTERM, syscall.SIGABRT)

	go func() {
		slog.Info("server listening")
		errchan <- server.ListenAndServe()
	}()

	// Block until
	select {
	case err := <-errchan:
		return err
	case <-stop:
		slog.Info("shutdown signaled")
	case <-ctx.Done():
		slog.Info("context Canceled")
	}

	slog.Info("shutting down server")
	ctx, cancel := context.WithTimeout(
		context.Background(),
		10*time.Second,
	)
	defer cancel()

	if err := server.Shutdown(ctx); err != nil {
		slog.Error("graceful shutdown failed", "err", err)
		return errors.Join(err, server.Close())
	}

	slog.Info("server stopped")
	return nil
}
