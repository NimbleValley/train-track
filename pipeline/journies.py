import argparse
import json
import sys
from datetime import datetime, timedelta, timezone

class Journey:
    def __init__(self, date, train, direction, sighting):
        self.date = date
        self.train = train
        self.direction = direction
        self.sightings = [sighting]

    def add_sighting(self, sighting):
        self.sightings.append(sighting)

# Hours between sightings before we consider it a new journey
max_sighting_gap = 3

# Minimum number of sightings for a journey to be considered valid
min_sightings_per_journey = 3

# Command line arguments, movements and crossings JSON files
parser = argparse.ArgumentParser(description="Load JSON files from CMD")
parser.add_argument("movement_filepath", help="Path to the movement JSON file")
parser.add_argument("crossings_filepath", help="Path to the crossings JSON file")
args = parser.parse_args()

with open(args.movement_filepath, "r", encoding="utf-8") as file:
    movement_data = json.load(file)

with open(args.crossings_filepath, "r", encoding="utf-8") as file:
    crossings_data = json.load(file)

# Length of data entries
entries = len(movement_data)

# If not enough data, don't bother going further
if(entries < 10):
    sys.exit("Stopping early: data too short.")

# TIme parser
def parse_time(s):
    return datetime.strptime(f"{s['date']} {s['time']}", "%m-%d-%Y %H:%M")

# Sort data by time so the oldest is first
movement_data.sort(key=parse_time)

# All train journeys
journeys = []

# Current train journeys, keyed by train number. This is used to determine if a new sighting belongs to an existing journey or starts a new one
latest = {} 

for sighting in movement_data:
    if sighting.get('location'):
        sighting['milepost'] = next((item.get('milepost') for item in crossings_data if sighting['location'] in item.get("name", "")), None)
    else:
        if sighting.get('city'):
            all_mp = [item.get('milepost') for item in crossings_data if sighting['city'] in item.get("city", "")]
            print(f"All mileposts for city {sighting['city']}: {all_mp}")
            sighting['milepost'] = round(sum(all_mp) / len(all_mp), 1) if all_mp else None
        else:
            sighting['milepost'] = None

    when = parse_time(sighting)
    train = sighting['train']
    journey = latest.get(train)

    if journey and when - parse_time(journey.sightings[-1]) <= timedelta(hours=max_sighting_gap):
        journey.add_sighting(sighting)
    else:
        journey = Journey(when, train, sighting['direction'], sighting)
        latest[train] = journey
        journeys.append(journey)

# Only keep journeys with at least min_sightings_per_journey sightings
journeys = [j for j in journeys if len(j.sightings) >= min_sightings_per_journey]

# Log for debugging
for j in journeys:
    print(f"Journey: {j.train} {j.direction} {j.date} has {len(j.sightings)} sightings.")

# More stats
print(f"Total journeys: {len(journeys)}")

# Save the journeys to a JSON file
output = [
    {
        "date": j.date.isoformat(),  # datetime isn't JSON serializable
        "train": j.train,
        "direction": j.direction,
        "sightings": j.sightings,
    }
    for j in journeys
]

with open("journeys.json", "w", encoding="utf-8") as file:
    json.dump(output, file, indent=2)
    print("Saved journeys to journeys.json")
