package mockdata

import "vwork/web/viewmodels"

const workshopPhone = "+94112345678"
const customerName = "Sachin Perera"

func customerLayout(route, label, title string) viewmodels.CustomerLayout {
	return viewmodels.CustomerLayout{
		DisplayName: customerName, WorkshopPhone: workshopPhone, Email: "sachin@example.lk", Mobile: "0712345678", Address: "24 Park Road, Colombo 05", Role: "Customer", WorkshopStatus: "Workshop Open: 8:00 AM – 6:00 PM",
		Title: title + " · Customer portal", ActiveRoute: route, RouteLabel: label,
		Notifications: []viewmodels.Notification{
			{ID: 1, Title: "Repair completed", Message: "Your diagnostic service for WP CAB-7892 has been completed.", Type: "success", Link: "/customer/history?plate=WP+CAB-7892", TimeAgo: "10 minutes ago"},
			{ID: 2, Title: "Appointment updates", Message: "Review your latest appointments and requests.", Type: "info", Link: "/customer/appointments", TimeAgo: "Yesterday"},
			{ID: 3, Title: "Invoice ready", Message: "Invoice INV-2026-0041 is ready to view.", Type: "warning", Link: "/customer/invoices/1", TimeAgo: "2 days ago"},
			{ID: 4, Title: "Vehicle checked in", Message: "Vehicle WP CAB-7892 checked in for inspection.", Type: "info", Link: "/customer/overview", TimeAgo: "3 days ago", IsRead: true},
		},
	}
}
