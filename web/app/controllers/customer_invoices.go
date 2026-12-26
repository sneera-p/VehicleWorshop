package controllers

import (
	"net/http"
	"strconv"
	"strings"

	"vwork/web/mockdata"
	"vwork/web/viewmodels"
	"vwork/web/views"
	"vwork/web/views/customer"
)

func invoicesPage(w http.ResponseWriter, r *http.Request) {
	views.Render(w, r, customer.Records(customerInvoices(r)))
}

func invoicePage(w http.ResponseWriter, r *http.Request) {
	layout, row, ok := findInvoice(w, r)
	if !ok {
		return
	}
	for _, repair := range mockdata.Repairs().Rows {
		if repair.RelatedInvoice != nil && repair.RelatedInvoice.ID == row.ID {
			row.ServiceRecordID = repair.ID
			break
		}
	}
	printable := strings.HasSuffix(r.URL.Path, "/print")
	views.Render(w, r, customer.Statement(layout, row, printable))
}

func findInvoice(w http.ResponseWriter, r *http.Request) (viewmodels.CustomerLayout, viewmodels.Record, bool) {
	data := customerInvoices(r)
	for _, row := range data.Rows {
		if strconv.Itoa(row.ID) == r.PathValue("id") && row.Invoice != nil {
			data.Layout.Title = row.Invoice.Number
			data.Layout.RouteLabel = row.Invoice.Number
			return data.Layout, row, true
		}
	}
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	w.WriteHeader(http.StatusNotFound)
	views.Render(w, r, customer.MissingInvoice(data.Layout))
	return data.Layout, viewmodels.Record{}, false
}

func checkoutPage(w http.ResponseWriter, r *http.Request) {
	layout, row, ok := findInvoice(w, r)
	if !ok {
		return
	}
	receipt := strings.HasSuffix(r.URL.Path, "/receipt")
	if receipt {
		if row.Invoice.Reference != "DEMO-"+row.Invoice.Number {
			http.Redirect(w, r, row.URL(), http.StatusSeeOther)
			return
		}
		views.Render(w, r, customer.Checkout(layout, row, nil, true, false))
		return
	}
	if row.Balance() == 0 {
		http.Redirect(w, r, row.URL(), http.StatusSeeOther)
		return
	}

	submitted := r.Method == http.MethodPost
	labels := make(map[string]string)
	for _, card := range mockdata.Cards() {
		labels[card.Token] = card.Label
		if submitted && card.Token == r.PostFormValue("card") && card.Approved {
			http.SetCookie(w, &http.Cookie{
				Name: mockPaymentCookie(row.ID), Value: row.Invoice.Number,
				Path: "/customer", SameSite: http.SameSiteStrictMode,
			})
			http.Redirect(w, r, row.URL()+"/receipt", http.StatusSeeOther)
			return
		}
	}
	views.Render(w, r, customer.Checkout(layout, row, labels, false, submitted))
}

// This browser-session cookie only simulates payment in the mock UI.
// The customer logout script clears cookies with this prefix.
func mockPaymentCookie(id int) string {
	return "preview_card_" + strconv.Itoa(id)
}

func applyMockPayment(r *http.Request, row viewmodels.Record) {
	if row.Balance() == 0 {
		return
	}
	cookie, err := r.Cookie(mockPaymentCookie(row.ID))
	if err != nil || cookie.Value != row.Invoice.Number {
		return
	}
	row.Invoice.Status = "Paid"
	row.Invoice.Method = "Card (simulation)"
	row.Invoice.Reference = "DEMO-" + row.Invoice.Number
	row.Invoice.Notes = ""
}

func customerInvoices(r *http.Request) viewmodels.Records {
	data := mockdata.Invoices()
	for _, row := range data.Rows {
		applyMockPayment(r, row)
	}
	return data
}
