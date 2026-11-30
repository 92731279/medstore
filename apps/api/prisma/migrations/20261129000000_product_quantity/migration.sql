-- Stock en quantité : colonne ajoutée, puis initialisée à partir de l'ancien statut de disponibilité.
ALTER TABLE "Product" ADD COLUMN "quantity" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "OrderItem" ADD COLUMN "deducted" INTEGER NOT NULL DEFAULT 0;

UPDATE "Product"
SET "quantity" = CASE "stock"::text WHEN 'IN' THEN 50 WHEN 'LOW' THEN 3 ELSE 0 END;
