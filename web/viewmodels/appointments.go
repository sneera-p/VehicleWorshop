package viewmodels

import "time"

type Booking struct {
	Layout   CustomerLayout
	Vehicles []Vehicle
}

type Appointments struct {
	Layout CustomerLayout
	Items  []AppointmentEntry
	Phone  string
	Today  time.Time
}

type AppointmentEntry struct {
	ID                                           int
	Date                                         time.Time
	Time, Vehicle, Plate, Service, Status, Notes string
}

func (a AppointmentEntry) Category() string {
	switch a.Status {
	case "Upcoming", "Confirmed":
		return "upcoming"
	case "Pending":
		return "pending"
	case "Cancelled":
		return "cancelled"
	case "Completed":
		return "completed"
	default:
		return "other"
	}
}

type AppointmentCounts struct {
	Today, Upcoming, Completed, ServicedThisYear int
}

func (a Appointments) Counts() AppointmentCounts {
	var counts AppointmentCounts
	for _, item := range a.Items {
		switch item.Category() {
		case "upcoming":
			counts.Upcoming++
			if item.Date.Format(time.DateOnly) == a.Today.Format(time.DateOnly) {
				counts.Today++
			}
		case "completed":
			counts.Completed++
			if item.Date.Year() == a.Today.Year() {
				counts.ServicedThisYear++
			}
		}
	}
	return counts
}
