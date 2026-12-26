package viewmodels

import "strings"

type CustomerLayout = PortalLayout
type PortalLayout struct {
	FrontDesk, Technician                 bool
	Email, Mobile, Address, WorkshopPhone string

	Title, ActiveRoute, RouteLabel, CSRF string
	DisplayName, Role, WorkshopStatus    string
	Notifications                        []Notification
	Vehicles                             []Vehicle
	Visits                               []AppointmentEntry
	CurrentService                       *Service
}

func (c PortalLayout) Initial() string {
	for _, r := range c.DisplayName {
		return strings.ToUpper(string(r))
	}
	return ""
}

func (c PortalLayout) UnreadCount() int {
	count := 0
	for _, n := range c.Notifications {
		if !n.IsRead {
			count++
		}
	}
	return count
}

type Notification struct {
	ID                                  int
	Title, Message, Type, Link, TimeAgo string
	IsRead                              bool
}

func (c PortalLayout) Staff() bool { return c.FrontDesk || c.Technician }

func (c PortalLayout) Path(customer, staff string) string {
	if c.Staff() {
		return staff
	}
	return customer
}

func (c PortalLayout) Variant(customer, desk, tech string) string {
	if c.Technician {
		return tech
	}
	return c.Path(customer, desk)
}

func (c PortalLayout) Home() string {
	return c.Variant("/customer/overview", "/staff/frontdesk/dashboard", "/staff/technician/dashboard")
}
func (c PortalLayout) Link(section string) string {
	if c.Staff() {
		return c.Home() + "?section=" + section
	}
	return "/customer/" + section
}
