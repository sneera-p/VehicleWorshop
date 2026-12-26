package controllers

import (
	"net/http"

	"vwork/web/app/middleware"
	"vwork/web/mockdata"
	"vwork/web/views"
	"vwork/web/views/customer"
)

type CustomerDeps struct {
	Logger      middleware.Middleware
	CsrfProtect middleware.Middleware
}

func appointmentsPage(w http.ResponseWriter, r *http.Request) {
	data := mockdata.Appointments()
	data.Layout.CurrentService = mockdata.CurrentService()
	views.Render(w, r, customer.Appointments(data))
}

func dashboardPage(w http.ResponseWriter, r *http.Request) {
	data := mockdata.Dashboard()
	data.Layout.Vehicles = mockdata.Vehicles().Vehicles
	invoices := customerInvoices(r)
	unpaidCount := invoices.Outstanding()
	unpaidTotal := float64(invoices.Balance())
	data.Stats.UnpaidInvoiceCount = &unpaidCount
	data.Stats.UnpaidInvoiceTotal = &unpaidTotal
	views.Render(w, r, customer.Dashboard(data))
}

func vehiclesPage(w http.ResponseWriter, r *http.Request) {
	data := mockdata.Vehicles()
	invoices := customerInvoices(r)
	for i := range data.Vehicles {
		vehicle := &data.Vehicles[i]
		for _, row := range invoices.Rows {
			if row.Plate == vehicle.LicensePlate && row.Balance() > 0 {
				vehicle.Outstanding = append(vehicle.Outstanding, row)
			}
		}
	}
	data.Layout.Visits = mockdata.Appointments().Items
	data.Layout.CurrentService = mockdata.CurrentService()
	views.Render(w, r, customer.Vehicles(data))
}

func bookingPage(w http.ResponseWriter, r *http.Request) {
	data := mockdata.Booking()
	views.Render(w, r, customer.Booking(data))
}

func historyPage(w http.ResponseWriter, r *http.Request) {
	data := mockdata.Repairs()
	for _, repair := range data.Rows {
		if repair.RelatedInvoice != nil {
			applyMockPayment(r, *repair.RelatedInvoice)
		}
	}
	views.Render(w, r, customer.Records(data))
}

func profilePage(w http.ResponseWriter, r *http.Request) {
	data := mockdata.Profile()
	data.Vehicles = mockdata.Vehicles().Vehicles
	data.Visits = mockdata.Appointments().Items
	data.CurrentService = mockdata.CurrentService()
	views.Render(w, r, customer.Profile(data))
}

func RegisterCustomerController(mux *http.ServeMux, deps CustomerDeps) {
	register := func(pattern string, handler http.HandlerFunc) {
		mux.Handle(pattern, middleware.Chain(handler, deps.Logger, deps.CsrfProtect))
	}

	register("GET /customer/{$}", dashboardPage)
	register("GET /customer/overview", dashboardPage)
	register("GET /customer/dashboard", dashboardPage)
	register("GET /customer/vehicles", vehiclesPage)
	register("GET /customer/search", vehiclesPage)
	register("GET /customer/appointments", appointmentsPage)
	register("GET /customer/appointments/book", bookingPage)
	register("GET /customer/history", historyPage)
	register("GET /customer/profile", profilePage)

	register("GET /customer/invoices", invoicesPage)
	register("GET /customer/invoices/{id}", invoicePage)
	register("GET /customer/invoices/{id}/print", invoicePage)
	register("GET /customer/invoices/{id}/pay", checkoutPage)
	register("POST /customer/invoices/{id}/pay", checkoutPage)
	register("GET /customer/invoices/{id}/receipt", checkoutPage)
}
