package viewmodels

import (
	"strconv"
	"time"
)

type Record struct {
	ID                                       int
	Date                                     time.Time
	Model, Plate, Service, Mechanic, Details string
	Amount                                   int
	Invoice                                  *Invoice
	RelatedInvoice                           *Record
	ServiceRecordID                          int
	Issue                                    string
}
type Invoice struct {
	Number, Due, VIN, Trim, Status, Name, Email, Phone, Method, Reference, Notes string
	Subtotal, Discount, Tax, PaidAmount                                          int
	Items                                                                        []LineItem
}
type LineItem struct {
	Description, Kind string
	Quantity, Price   int
}

func (r Record) URL() string   { return "/customer/invoices/" + strconv.Itoa(r.ID) }
func (r Record) Day() string   { return r.Date.Format(time.DateOnly) }
func (r Record) Label() string { return r.Date.Format("Jan 02, 2006") }
func (r Record) Status() string {
	if r.Invoice != nil {
		return r.Invoice.Status
	}
	return ""
}

type Records struct {
	Layout  CustomerLayout
	Rows    []Record
	Billing bool
}

func (r Records) Plates() []string {
	var out []string
	seen := map[string]bool{}
	for _, row := range r.Rows {
		if !seen[row.Plate] {
			out = append(out, row.Plate)
			seen[row.Plate] = true
		}
	}
	return out
}
func (r Records) Total() int {
	n := 0
	for _, row := range r.Rows {
		n += row.Amount
	}
	return n
}
func (r Records) Outstanding() int {
	n := 0
	for _, row := range r.Rows {
		if row.Invoice != nil && row.Status() != "Paid" {
			n++
		}
	}
	return n
}
func Money(amount int) string {
	return DashboardStats{UnpaidInvoiceTotal: new(float64(amount))}.InvoiceLabel()
}

func (r Record) Balance() int {
	if r.Invoice == nil || r.Status() == "Paid" {
		return 0
	}
	return max(0, r.Amount-r.Invoice.PaidAmount)
}

func (r Records) Balance() int {
	total := 0
	for _, row := range r.Rows {
		total += row.Balance()
	}
	return total
}
