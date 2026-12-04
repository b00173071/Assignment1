migrate((app) => {
  const collection = app.findCollectionByNameOrId("products");

  collection.fields.getByName("name").name = "legacy_name";
  collection.fields.getByName("price").name = "legacy_price";
  collection.fields.add(new SelectField({
    name: "brand",
    maxSelect: 1,
    values: ["Dell", "Lenovo", "Acer"],
  }));
  collection.fields.add(new TextField({
    name: "model",
    required: true,
    min: 1,
    max: 100,
  }));
  collection.fields.add(new NumberField({
    name: "price",
    required: true,
    min: 0,
  }));

  app.save(collection);
  app.db().newQuery(`
    UPDATE products
    SET model = legacy_name,
        price = CAST(legacy_price AS REAL)
  `).execute();
});
