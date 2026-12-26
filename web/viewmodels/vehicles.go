package viewmodels

type Vehicles struct {
	Layout   CustomerLayout
	Vehicles []Vehicle
}

type Vehicle struct {
	ID                                int
	LicensePlate, Model, Mileage, VIN string
	TrimBadge, Image, ImageCredit     string
	InService                         bool
	Recent                            []Record
	Current                           *Service
	Outstanding                       []Record
}

func (v Vehicles) ActiveServiceCount() int {
	count := 0
	for _, vehicle := range v.Vehicles {
		if vehicle.InService {
			count++
		}
	}
	return count
}
