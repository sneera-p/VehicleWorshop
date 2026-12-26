package mockdata

import "vwork/web/viewmodels"

func Vehicles() viewmodels.Vehicles {
	page := viewmodels.Vehicles{
		Layout: customerLayout("vehicles", "Vehicles", "My Vehicles"),
		Vehicles: []viewmodels.Vehicle{
			{ID: 1,
				ImageCredit:  "Toyota Corolla Axio Hybrid by Tokumeigakarinoaoshima, Wikimedia Commons, CC BY-SA 4.0",
				LicensePlate: "WP CBA-4321",
				Model:        "2018 Toyota Axio",
				Mileage:      "68,500 km",
				VIN:          "JTDBR32E720123456",
				TrimBadge:    "1.5L Hybrid e-CVT",
				Image:        "img/vehicles/axio.jpg",
			},
			{ID: 2,
				LicensePlate: "WP CAB-7892",
				Model:        "2021 Land Cruiser Prado",
				Mileage:      "42,300 km",
				VIN:          "JTEBR3FJ10K123456",
				TrimBadge:    "2.8L D-4D 4WD",
				Image:        "img/vehicles/suv.jpg",
				InService:    true,
			},
			{ID: 3,
				LicensePlate: "WP CAD-1029",
				Model:        "2020 BMW 330e M-Sport",
				Mileage:      "31,200 km",
				VIN:          "WBA5P9C05LF123456",
				TrimBadge:    "2.0L PHEV 292hp",
				Image:        "img/vehicles/bmw.jpg",
			},
		},
	}

	records := Repairs().Rows
	for i := range page.Vehicles {
		v := &page.Vehicles[i]
		if v.InService {
			v.Current = CurrentService()
		}
		for _, r := range records {
			if r.Plate == v.LicensePlate && len(v.Recent) < 3 {
				v.Recent = append(v.Recent, r)
			}
		}
	}
	return page
}
