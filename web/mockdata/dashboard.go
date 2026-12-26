package mockdata

import "vwork/web/viewmodels"

// Dashboard mirrors CustomerDashboardController::overviewPage and the layout defaults.
func Dashboard() viewmodels.Dashboard {
	appointments := Appointments().Items
	next := appointments[0]
	vehicles := Vehicles()
	invoices := Invoices()
	return viewmodels.Dashboard{
		Appointments:   appointments,
		Layout:         customerLayout("overview", "Overview", "Overview"),
		Stats:          viewmodels.DashboardStats{ActiveVehicles: new(len(vehicles.Vehicles)), VehiclesInShop: new(vehicles.ActiveServiceCount()), UpcomingAppointment: &viewmodels.Appointment{DateLabel: next.Date.Format("Jan 02, 2006"), RelativeLabel: next.Time}, UnpaidInvoiceCount: new(invoices.Outstanding()), UnpaidInvoiceTotal: new(float64(invoices.Balance()))},
		CurrentService: CurrentService(),
		RecentActivity: []viewmodels.Activity{
			{Title: "Parts replacement started", Vehicle: "2021 Land Cruiser Prado", TimeLabel: "11:15 AM", Link: "/customer/overview#tracking"},
			{Vehicle: "2021 Land Cruiser Prado", Title: "Diagnostic report completed", TimeLabel: "10:45 AM", Link: "/customer/overview#current-service"},
			{Vehicle: "2018 Toyota Axio", Title: "Appointment confirmed", TimeLabel: "Yesterday", Link: "/customer/appointments"},
		},
	}
}

func CurrentService() *viewmodels.Service {
	return &viewmodels.Service{
		Status: "In progress", VehicleID: 2, VehicleName: "2021 Land Cruiser Prado", LicensePlate: "WP CAB-7892",
		Description: "Comprehensive vehicle service", Reference: "APT-0182", Started: "Today, 8:30 AM",
		Milestones: []viewmodels.Milestone{
			{Label: "Vehicle received", Status: "done", Time: "8:30 AM", Note: "Your vehicle was checked in."},
			{Label: "Diagnostic scan", Status: "done", Time: "10:45 AM", Note: "The technician completed the initial inspection."},
			{Label: "Parts replacement", Status: "active", Time: "11:15 AM", Note: "The workshop is fitting replacement parts."},
			{Label: "Final checks and collection", Status: "pending", Note: "We’ll let you know when your vehicle is ready."},
		},
	}
}
