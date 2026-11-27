"""Bangladesh crop seasons from the calendar date.
Rabi: 16 Oct - 15 Mar, Kharif-1: 16 Mar - 15 Jul, Kharif-2: 16 Jul - 15 Oct.
"""
from datetime import date
from django.utils import timezone
from .models import Season
def current_season(today: date | None = None) -> str:
    d = today or timezone.localdate()
    key = (d.month, d.day)
    if key >= (10, 16) or key <= (3, 15):
        return Season.RABI
    if key <= (7, 15):
        return Season.KHARIF1
    return Season.KHARIF2
def season_year(today: date | None = None) -> int:
    """Rabi that starts in Oct-Dec belongs to the next calendar year's harvest."""
    d = today or timezone.localdate()
    if current_season(d) == Season.RABI and d.month >= 10:
        return d.year + 1
    return d.year