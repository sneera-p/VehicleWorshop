package mockdata

import (
	"sort"
	"time"
	"vwork/web/viewmodels"
)

// Preview records from the PHP fixtures. Invoice totals use the itemized statement.
func Profile() viewmodels.CustomerLayout { return customerLayout("profile", "Profile", "Profile") }

func Invoices() viewmodels.Records {
	return viewmodels.Records{Layout: customerLayout("invoices", "Invoices", "Invoices"), Billing: true, Rows: []viewmodels.Record{
		{Date: time.Date(2026, 10, 12, 0, 0, 0, 0, time.Local), ID: 1, Model: "2021 Land Cruiser Prado", Plate: "WP CAB-7892", Service: "Full service — engine oil, filters, brakes", Amount: 112539,
			Invoice: &viewmodels.Invoice{Number: "INV-2026-0041", Due: "Oct 26, 2026", VIN: "JTEBR3FJ10K123456", Trim: "2.8L D-4D 4WD", Status: "Unpaid", Name: customerName, Email: "sachin@example.lk", Phone: "+94 71 234 5678", Notes: "Next service due at 55,000 km or 6 months, whichever comes first.", Subtotal: 96600, Discount: 0, Tax: 15939, Items: []viewmodels.LineItem{
				{Description: "Synthetic Engine Oil (6L)", Kind: "part", Quantity: 1, Price: 18500},
				{Description: "Engine Oil Filter", Kind: "part", Quantity: 1, Price: 2800},
				{Description: "Air Filter Replacement", Kind: "part", Quantity: 1, Price: 4200},
				{Description: "Brake Pad Set — Front", Kind: "part", Quantity: 1, Price: 22400},
				{Description: "Brake Inspection & Fit", Kind: "labor", Quantity: 2, Price: 8500},
				{Description: "Full Service Labour", Kind: "labor", Quantity: 3, Price: 9500},
				{Description: "Vehicle Wash & Valet", Kind: "other", Quantity: 1, Price: 3200},
			}},
		},
		{Date: time.Date(2026, 9, 1, 0, 0, 0, 0, time.Local), ID: 2, Model: "2018 Toyota Axio", Plate: "WP CBA-4321", Service: "Brake replacement — full set", Amount: 69201,
			Invoice: &viewmodels.Invoice{Number: "INV-2026-0038", Due: "Sep 15, 2026", VIN: "JTDBR32E720123456", Trim: "1.5L Hybrid e-CVT", Status: "Paid", Name: customerName, Email: "sachin@example.lk", Phone: "+94 71 234 5678", Method: "Bank Transfer", Reference: "TXN-20260901-8821", Notes: "Loyalty discount applied — valued customer.", Subtotal: 61400, Discount: 2000, Tax: 9801, Items: []viewmodels.LineItem{
				{Description: "Brake Pad Set — Front", Kind: "part", Quantity: 1, Price: 16800},
				{Description: "Brake Pad Set — Rear", Kind: "part", Quantity: 1, Price: 14200},
				{Description: "Brake Disc — Front (×2)", Kind: "part", Quantity: 2, Price: 9500},
				{Description: "Brake Replacement Labour", Kind: "labor", Quantity: 2, Price: 5700},
			}},
		},
		{Date: time.Date(2026, 7, 14, 0, 0, 0, 0, time.Local), ID: 3, Model: "2020 BMW 330e M-Sport", Plate: "WP CAD-1029", Service: "Diagnostic scan and suspension check", Amount: 38445,
			Invoice: &viewmodels.Invoice{Number: "INV-2026-0031", Due: "Jul 28, 2026", VIN: "WBA5P9C05LF123456", Trim: "2.0L PHEV 292hp", Status: "Paid", Name: customerName, Email: "sachin@example.lk", Phone: "+94 71 234 5678", Method: "Cash", Reference: "", Subtotal: 33000, Discount: 0, Tax: 5445, Items: []viewmodels.LineItem{
				{Description: "Full Vehicle Diagnostic Scan", Kind: "labor", Quantity: 1, Price: 9500},
				{Description: "Suspension & Steering Inspection", Kind: "labor", Quantity: 2, Price: 7500},
				{Description: "Wheel Alignment (4-wheel)", Kind: "labor", Quantity: 1, Price: 6500},
				{Description: "Diagnostic Report Preparation", Kind: "other", Quantity: 1, Price: 2000},
			}},
		},
		{Date: time.Date(2025, 11, 8, 0, 0, 0, 0, time.Local), ID: 4, Model: "2018 Toyota Axio", Plate: "WP CBA-4321", Service: "Engine air filter and fuel system service", Amount: 24582,
			Invoice: &viewmodels.Invoice{Number: "INV-2025-0092", Due: "Nov 22, 2025", VIN: "JTDBR32E720123456", Trim: "1.5L Hybrid e-CVT", Status: "Paid", Name: customerName, Email: "sachin@example.lk", Phone: "+94 71 234 5678", Method: "Cash", Reference: "", Subtotal: 21100, Discount: 0, Tax: 3482, Items: []viewmodels.LineItem{
				{Description: "Engine Air Filter", Kind: "part", Quantity: 1, Price: 4200},
				{Description: "Cabin Air Filter", Kind: "part", Quantity: 1, Price: 3100},
				{Description: "Fuel System Cleaner", Kind: "part", Quantity: 1, Price: 2800},
				{Description: "Filter Replacement Labour", Kind: "labor", Quantity: 1, Price: 5500},
				{Description: "Fuel Injector Service", Kind: "labor", Quantity: 1, Price: 5500},
			}},
		},
		{Date: time.Date(2025, 8, 19, 0, 0, 0, 0, time.Local), ID: 5, Model: "2020 BMW 330e M-Sport", Plate: "WP CAD-1029", Service: "Hybrid system inspection and high-voltage check", Amount: 55454,
			Invoice: &viewmodels.Invoice{Number: "INV-2025-0074", Due: "Sep 02, 2025", VIN: "WBA5P9C05LF123456", Trim: "2.0L PHEV 292hp", Status: "Partially Paid", PaidAmount: 30000, Name: customerName, Email: "sachin@example.lk", Phone: "+94 71 234 5678", Notes: "", Subtotal: 47600, Discount: 0, Tax: 7854, Items: []viewmodels.LineItem{
				{Description: "Hybrid Battery Health Scan", Kind: "labor", Quantity: 1, Price: 12500},
				{Description: "High-Voltage System Inspection", Kind: "labor", Quantity: 2, Price: 11000},
				{Description: "Coolant Flush — Hybrid Circuit", Kind: "labor", Quantity: 1, Price: 7500},
				{Description: "Hybrid Coolant Fluid", Kind: "part", Quantity: 2, Price: 2800},
			}},
		},
		{Date: time.Date(2025, 5, 3, 0, 0, 0, 0, time.Local), ID: 6, Model: "2018 Toyota Axio", Plate: "WP CBA-4321", Service: "Tyre replacement — all four + alignment", Amount: 78167,
			Invoice: &viewmodels.Invoice{Number: "INV-2025-0051", Due: "May 17, 2025", VIN: "JTDBR32E720123456", Trim: "1.5L Hybrid e-CVT", Status: "Overdue", Name: customerName, Email: "sachin@example.lk", Phone: "+94 71 234 5678", Notes: "Invoice is overdue. Please contact us at +94 11 234 5678 to arrange payment.", Subtotal: 72100, Discount: 5000, Tax: 11067, Items: []viewmodels.LineItem{
				{Description: "Bridgestone Ecopia 185/65R15 (×4)", Kind: "part", Quantity: 4, Price: 14200},
				{Description: "Tyre Fitting & Balancing (×4)", Kind: "labor", Quantity: 4, Price: 2200},
				{Description: "4-Wheel Alignment", Kind: "labor", Quantity: 1, Price: 6500},
			}},
		},
	}}
}
func Repairs() viewmodels.Records {
	page := viewmodels.Records{Layout: customerLayout("history", "Repair History", "Repair History"), Billing: false, Rows: []viewmodels.Record{
		{Date: time.Date(2026, 9, 1, 0, 0, 0, 0, time.Local), ID: 1, Model: "2015 Honda Fit", Plate: "NW WP-9876", Service: "Brake Replacement", Mechanic: "Dishan Karunaratne", Details: "Front brake pads and discs replaced; road test completed.", Amount: 38500},
		{Date: time.Date(2026, 6, 14, 0, 0, 0, 0, time.Local), ID: 2, Model: "2018 Toyota Axio", Plate: "WP CBA-4321", Service: "Oil and Filter Service", Mechanic: "Sahan Nimesh", Details: "Engine oil and oil filter replaced; multi-point inspection completed.", Amount: 24800},
		{Date: time.Date(2026, 2, 22, 0, 0, 0, 0, time.Local), ID: 3, Model: "2021 Land Cruiser Prado", Plate: "WP CAB-7892", Service: "Transmission Service", Mechanic: "Manjula Kulatunga", Details: "Transmission fluid and differential oil serviced.", Amount: 96400},
		{Date: time.Date(2025, 11, 8, 0, 0, 0, 0, time.Local), ID: 4, Model: "2018 Toyota Axio", Plate: "WP CBA-4321", Service: "Engine Air Filter Replacement", Mechanic: "Sahan Nimesh", Details: "Engine air filter replaced and intake system checked.", Amount: 12800},
		{Date: time.Date(2025, 8, 19, 0, 0, 0, 0, time.Local), ID: 5, Model: "2020 BMW 330e M-Sport", Plate: "WP CAD-1029", Service: "Hybrid System Inspection", Mechanic: "Dilan Perera", Details: "Hybrid battery health and high-voltage system inspected.", Amount: 54200},
		{Date: time.Date(2025, 5, 3, 0, 0, 0, 0, time.Local), ID: 6, Model: "2015 Honda Fit", Plate: "NW WP-9876", Service: "Tire Replacement", Mechanic: "Dishan Karunaratne", Details: "Four tires replaced and wheel alignment checked.", Amount: 78600},
		{Date: time.Date(2025, 1, 17, 0, 0, 0, 0, time.Local), ID: 7, Model: "2021 Land Cruiser Prado", Plate: "WP CAB-7892", Service: "Full Service", Mechanic: "Manjula Kulatunga", Details: "Scheduled full service including fluids, filters, and safety inspection.", Amount: 112500},
		{Date: time.Date(2024, 10, 11, 0, 0, 0, 0, time.Local), ID: 8, Model: "2018 Toyota Axio", Plate: "WP CBA-4321", Service: "Battery Replacement", Mechanic: "Sahan Nimesh", Details: "12V battery replaced and charging system tested.", Amount: 46800},
	}}

	for _, invoice := range Invoices().Rows {
		linked := false
		for i := range page.Rows {
			record := &page.Rows[i]
			if record.Plate == invoice.Plate && record.Day() == invoice.Day() {
				record.RelatedInvoice = &invoice
				record.Amount = invoice.Amount
				linked = true
				break
			}
		}
		if linked {
			continue
		}
		page.Rows = append(page.Rows, viewmodels.Record{
			ID: 100 + invoice.ID, Date: invoice.Date, Model: invoice.Model, Plate: invoice.Plate, Service: invoice.Service, Amount: invoice.Amount,
			RelatedInvoice: &invoice, Details: "Completed work and supplied parts are itemised below.",
		})
	}
	sort.SliceStable(page.Rows, func(i, j int) bool { return page.Rows[i].Date.After(page.Rows[j].Date) })
	return page
}
