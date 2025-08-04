Write-Output "Exporting local MongoDB collections..."

# Export collections from local MongoDB
mongoexport --db medical_db --collection MOESM1_ESM --out "MOESM1_ESM.json" --jsonArray
mongoexport --db medical_db --collection model_metadata --out "model_metadata.json" --jsonArray

Write-Output "Copying files into Docker MongoDB container..."

# Copy exported JSON files into the Docker container
docker cp "MOESM1_ESM.json" mlops-mongodb:/MOESM1_ESM.json
docker cp "model_metadata.json" mlops-mongodb:/model_metadata.json

Write-Output "Importing into MongoDB inside Docker container..."

# Import data into the Docker MongoDB
docker exec mlops-mongodb mongoimport --db medical_db --collection MOESM1_ESM --file /MOESM1_ESM.json --jsonArray --drop
docker exec mlops-mongodb mongoimport --db medical_db --collection model_metadata --file /model_metadata.json --jsonArray --drop

Write-Output "Sync completed successfully!"
