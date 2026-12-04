# Laptop Ledger

Products can be listed, searched, added, viewed, edited, and deleted. 
The admin page compares quantities by brand with Recharts and Chart.js.

## Run

`docker compose up -d --build`
`npm run seed:products`
`npm run dev`

Redis key `laptop-ledger:homepage:v1`

## API

`GET /api/products` list all products
`POST /api/products` create a product
`GET /api/products/:id` read one product
`PATCH /api/products/:id` update a product
`DELETE /api/products/:id` delete a product
`GET /api/homepage` return homepage copy from Redis

## Tests

`tests/TEST_PLAN.md` `npm run test:e2e`
