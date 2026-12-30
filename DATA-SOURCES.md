# Bundled geographical data

## GeoNames

Source: https://download.geonames.org/export/dump/IN.zip
Admin names: https://download.geonames.org/export/dump/admin1CodesASCII.txt

GeoNames geographical data is distributed under Creative Commons Attribution 4.0 (CC BY 4.0): https://creativecommons.org/licenses/by/4.0/
Attribution: GeoNames, https://www.geonames.org/

Changes: extracted Indian populated-place records (feature class P); retained name, administrative state, latitude and longitude. The primary list has 7,391 records with a reported positive population. Prefix-search shards include 558,037 populated-place records, including villages and localities. These figures describe the downloaded dataset, not an official count of Indian cities. It may contain duplicates, historical names, misspellings and omissions. Geographic data is bundled with this version; it is not a live feed.

`public/india-cities.json`: primary list. `public/places/*.json`: full letter shards. Search loads one shard for the first letter of the city name and shows up to 70 matching results. State-name search uses the primary list plus the currently loaded shard; use a city prefix for smaller localities. Custom entry is available for places missing from the source.

## Natural Earth

India geography from https://github.com/datasets/geo-countries
Source data: Natural Earth, public domain, https://www.naturalearthdata.com/about/terms-of-use/

Changes: extracted the India feature into `public/india.geojson`. Boundary representation follows Natural Earth and is not an official Survey of India boundary map.
