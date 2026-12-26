package viewmodels

import (
	"strconv"
	"strings"
)

type Dashboard struct {
	Layout         CustomerLayout
	Appointments   []AppointmentEntry
	FullName       string
	Stats          DashboardStats
	CurrentService *Service
	RecentActivity []Activity
}

func (d Dashboard) Greeting() string {
	name := strings.TrimSpace(d.FullName)
	if name == "" {
		return "Welcome back."
	}
	return "Welcome back, " + name + "."
}

type DashboardStats struct {
	ActiveVehicles, VehiclesInShop *int
	UpcomingAppointment            *Appointment
	UnpaidInvoiceCount             *int
	UnpaidInvoiceTotal             *float64
	Currency                       string
}

func (s DashboardStats) InvoiceLabel() string {
	if s.UnpaidInvoiceTotal == nil {
		return "—"
	}
	currency := s.Currency
	if currency == "" {
		currency = "LKR"
	}
	amount := strconv.FormatFloat(*s.UnpaidInvoiceTotal, 'f', 2, 64)
	for i := strings.IndexByte(amount, '.') - 3; i > 0 && amount[i-1] != '-'; i -= 3 {
		amount = amount[:i] + "," + amount[i:]
	}
	return currency + " " + amount
}

type Appointment struct{ DateLabel, RelativeLabel string }
type Service struct {
	Status, VehicleName, LicensePlate string
	CompletionPercent                 int
	Description, Reference, Started   string
	VehicleID                         int
	Milestones                        []Milestone
}
type Milestone struct{ Label, Status, Time, Note string }
type Activity struct{ Title, TimeLabel, Link, Vehicle string }

func (m Milestone) State() string {
	switch m.Status {
	case "done", "active":
		return m.Status
	default:
		return "pending"
	}
}
