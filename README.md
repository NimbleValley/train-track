# TrainTrack: Tracking those trains

## Introduction
I'm a big fan of trains, especially photographing or recording their passage. Yet, with the lines around me being freight with no set schedules, it can be a bit tricky to find when they are coming. Fortunately, there are a lot of fellow train enthusiasts all over, especially on Facebook. Did you know most routes have their own "heads-up" Facebook groups? People post their updates of when and where they see trains on the line. I sought to find a way to consolidate months of sightings into a single website that would help me and other enthusiasts track those trains.

## Data Collection
I built a scraper to quickly gather data from the group. Bots are generally not allowed on Facebook. Furthermore, most groups I am interested in are private, requiring login to access. So, an autonomous bot was not the route I took when scraping data. Instead, running the scraper script opens a window in which i manually sign in and open the group. Then, I signal the scraper to begin as it scrolls through the page, targeting certain text elements like post titles, bodies, and date metadata. It collects all of this sequentially in a log file, line by line gathering this raw data.

## Data Cleaning
First, I run a prompt in an LLM to generate a JSON list of all railroad crossings on the rail line in question. The prompt and rules are saved so I can repeat the process when I expand the project to include more railroads. This file containing all crossings on the line is passed in with the raw data and another saved prompt with rules to the LLM in order to clean the data. The rules are strict and explicit so repetitions yield the same resulting data. It also allows the project to be modular for other rail lines. The cleaned data includes time, train type, crossing location, and direction, among other data.

## Data Analysis
The cleaned data is saved as a JSON file. For the first and currently only line, the Shoreline Subdivision, I imported the data to R-Studio to attempt to learn how to use the R language. After some mixed successes with plenty of help from documentation and LLMs, I created a line of best fit that models the train's milepost versus detection time, amounting in an average speed of 17 MPH. However, a scatter plot shows many anomalies and deviations, especially a stop along the route which some trains must deviate to work industry for an unpredictable period. This involves switching cars, refueling, and other maintenance that makes remaining timings much less predictable. Nevertheless, crossings before the stop are predictable given one single time-location datapoint. 

## Front End
The website itself is not live yet but runs on React using React Router. It shows crossings and times. Average times are also shown if railfans have no prior information.

## Next Steps
- Expand the data to include more lines
- Add real-time scanning to show where live trains may be
- Further automate scraping
