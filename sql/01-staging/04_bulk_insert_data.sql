:setvar DataRoot "C:\NovaTrade\data\sql_load"

-- Run in SSMS SQLCMD mode or with sqlcmd. Override DataRoot with the absolute
-- directory containing the generated TSV files. The SQL Server service account
-- must have read permission on that directory.

USE NovaTrade_Staging;
GO

EXEC sp_MSforeachtable 'TRUNCATE TABLE ?';
GO

USE NovaTrade_Staging;
GO

BULK INSERT stg.ProductCategories_Raw FROM '$(DataRoot)\product_categories.tsv'
WITH (FIRSTROW = 2, FIELDTERMINATOR = '\t', ROWTERMINATOR = '0x0a', TABLOCK);
GO

BULK INSERT stg.Products_Raw FROM '$(DataRoot)\products.tsv'
WITH (FIRSTROW = 2, FIELDTERMINATOR = '\t', ROWTERMINATOR = '0x0a', TABLOCK);
GO

BULK INSERT stg.Branches_Raw FROM '$(DataRoot)\branches.tsv'
WITH (FIRSTROW = 2, FIELDTERMINATOR = '\t', ROWTERMINATOR = '0x0a', TABLOCK);
GO

BULK INSERT stg.Godowns_Raw FROM '$(DataRoot)\godowns.tsv'
WITH (FIRSTROW = 2, FIELDTERMINATOR = '\t', ROWTERMINATOR = '0x0a', TABLOCK);
GO

BULK INSERT stg.SalesHeads_Raw FROM '$(DataRoot)\sales_heads.tsv'
WITH (FIRSTROW = 2, FIELDTERMINATOR = '\t', ROWTERMINATOR = '0x0a', TABLOCK);
GO

BULK INSERT stg.Distributors_Raw FROM '$(DataRoot)\distributors.tsv'
WITH (FIRSTROW = 2, FIELDTERMINATOR = '\t', ROWTERMINATOR = '0x0a', TABLOCK);
GO

BULK INSERT stg.ProductPriceHistory_Raw FROM '$(DataRoot)\product_price_history.tsv'
WITH (FIRSTROW = 2, FIELDTERMINATOR = '\t', ROWTERMINATOR = '0x0a', TABLOCK);
GO

BULK INSERT stg.PriceLists_Raw FROM '$(DataRoot)\price_lists.tsv'
WITH (FIRSTROW = 2, FIELDTERMINATOR = '\t', ROWTERMINATOR = '0x0a', TABLOCK);
GO

BULK INSERT stg.PriceListItems_Raw FROM '$(DataRoot)\price_list_items.tsv'
WITH (FIRSTROW = 2, FIELDTERMINATOR = '\t', ROWTERMINATOR = '0x0a', TABLOCK);
GO

BULK INSERT stg.Schemes_Raw FROM '$(DataRoot)\schemes.tsv'
WITH (FIRSTROW = 2, FIELDTERMINATOR = '\t', ROWTERMINATOR = '0x0a', TABLOCK);
GO

BULK INSERT stg.SchemeSlabs_Raw FROM '$(DataRoot)\scheme_slabs.tsv'
WITH (FIRSTROW = 2, FIELDTERMINATOR = '\t', ROWTERMINATOR = '0x0a', TABLOCK);
GO

BULK INSERT stg.SalesOrders_Raw FROM '$(DataRoot)\sales_orders.tsv'
WITH (FIRSTROW = 2, FIELDTERMINATOR = '\t', ROWTERMINATOR = '0x0a', TABLOCK);
GO

BULK INSERT stg.SalesOrderItems_Raw FROM '$(DataRoot)\sales_order_items.tsv'
WITH (FIRSTROW = 2, FIELDTERMINATOR = '\t', ROWTERMINATOR = '0x0a', TABLOCK);
GO

BULK INSERT stg.Dispatches_Raw FROM '$(DataRoot)\dispatches.tsv'
WITH (FIRSTROW = 2, FIELDTERMINATOR = '\t', ROWTERMINATOR = '0x0a', TABLOCK);
GO

BULK INSERT stg.StockInward_Raw FROM '$(DataRoot)\stock_inward.tsv'
WITH (FIRSTROW = 2, FIELDTERMINATOR = '\t', ROWTERMINATOR = '0x0a', TABLOCK);
GO

BULK INSERT stg.StockOutward_Raw FROM '$(DataRoot)\stock_outward.tsv'
WITH (FIRSTROW = 2, FIELDTERMINATOR = '\t', ROWTERMINATOR = '0x0a', TABLOCK);
GO

BULK INSERT stg.InventorySnapshot_Raw FROM '$(DataRoot)\inventory_snapshot.tsv'
WITH (FIRSTROW = 2, FIELDTERMINATOR = '\t', ROWTERMINATOR = '0x0a', TABLOCK);
GO
