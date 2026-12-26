package mockdata

import (
	"time"
	"vwork/web/viewmodels"
)

func Booking() viewmodels.Booking {
	page := viewmodels.Booking{Layout: customerLayout("appointments", "Book Appointment", "Book Appointment")}
	for _, vehicle := range Vehicles().Vehicles {
		if !vehicle.InService {
			page.Vehicles = append(page.Vehicles, vehicle)
		}
	}
	return page
}

func Appointments() viewmodels.Appointments {
	now := time.Now()
	today := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, now.Location())
	return viewmodels.Appointments{
		Layout: customerLayout("appointments", "Appointments", "Appointments"),
		Phone:  workshopPhone,
		Today:  today,
		// Keep the PHP samples upcoming and completed as the preview date changes.
		Items: []viewmodels.AppointmentEntry{
			{ID: 1, Date: today.AddDate(0, 0, 7), Time: "09:00 AM", Vehicle: "2018 Toyota Axio", Plate: "WP CBA-4321", Service: "Full Service", Status: "Upcoming"},
			{ID: 3, Date: today, Time: "08:30 AM", Vehicle: "2021 Land Cruiser Prado", Plate: "WP CAB-7892", Service: "Comprehensive vehicle service", Status: "In progress"},
			{ID: 2, Date: today.AddDate(0, 0, -30), Time: "10:30 AM", Vehicle: "2015 Honda Fit", Plate: "NW WP-9876", Service: "Brake Replacement", Status: "Completed"},
		},
	}
}
