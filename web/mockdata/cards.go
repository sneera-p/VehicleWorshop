package mockdata

// Tokens identify simulated provider outcomes. No card details enter the preview.
type PreviewCard struct {
	Token, Label string
	Approved     bool
}

func Cards() []PreviewCard {
	return []PreviewCard{
		{"demo-approved", "Demo card •••• 4242", true},
		{"demo-declined", "Demo card •••• 0002 (declines)", false},
	}
}
