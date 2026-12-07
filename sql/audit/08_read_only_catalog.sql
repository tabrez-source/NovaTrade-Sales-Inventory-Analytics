-- NovaTrade Reference 08 | REQ-004 | 2026-12-05
-- Read-only catalog / backup-history evidence. No business row data.
-- Run via SQLCMD -b against localhost, never against a production instance.
SET NOCOUNT ON;
USE [master];
GO
IF (SELECT COUNT(*) FROM sys.databases WHERE name IN (N'NovaTrade_Staging',N'NovaTrade_OLTP',N'NovaTrade_DW') AND state_desc = N'ONLINE' AND HAS_DBACCESS(name)=1) <> 3
    THROW 50001, 'Expected three accessible ONLINE V1 databases. Stop and inspect.', 1;
PRINT '=== V1 DATABASE SETTINGS ===';
SELECT name, state_desc, recovery_model_desc, compatibility_level,
       is_read_only, log_reuse_wait_desc, page_verify_option_desc
FROM sys.databases WHERE name IN (N'NovaTrade_Staging',N'NovaTrade_OLTP',N'NovaTrade_DW') ORDER BY name;
GO
PRINT '=== BACKUP HISTORY: LATEST FULL / DIFFERENTIAL / LOG (MSDB ONLY) ===';
;WITH dbs AS (
    SELECT name FROM sys.databases WHERE name IN (N'NovaTrade_Staging',N'NovaTrade_OLTP',N'NovaTrade_DW')
), kinds AS (
    SELECT backup_type FROM (VALUES ('D'),('I'),('L')) v(backup_type)
)
SELECT d.name AS database_name, k.backup_type,
       b.backup_start_date, b.backup_finish_date, b.is_copy_only, b.has_backup_checksums,
       b.is_damaged, b.backup_set_id
FROM dbs d CROSS JOIN kinds k
OUTER APPLY (
    SELECT TOP (1) backup_start_date, backup_finish_date, is_copy_only, has_backup_checksums, is_damaged, backup_set_id
    FROM msdb.dbo.backupset b WHERE b.database_name = d.name AND b.type = k.backup_type
    ORDER BY backup_finish_date DESC, backup_set_id DESC
) b ORDER BY d.name,k.backup_type;
PRINT 'D=full, I=differential, L=log; NULL=no matching history; history does not prove restore readiness.';
GO
USE [NovaTrade_Staging];
GO
PRINT '######## NovaTrade_Staging ########';
PRINT '=== OBJECT INVENTORY ===';
SELECT DB_NAME() AS database_name, s.name AS schema_name, o.name AS object_name, o.type_desc
FROM sys.objects o JOIN sys.schemas s ON s.schema_id=o.schema_id
WHERE o.is_ms_shipped=0 AND o.type IN ('U','V','P','FN','IF','TF','TR','SN','SO')
ORDER BY s.name,o.type_desc,o.name;
PRINT '=== TABLE ROW COUNT ESTIMATES (CATALOG, NO DATA SCAN) ===';
SELECT s.name AS schema_name,t.name AS table_name,SUM(p.rows) AS estimated_rows
FROM sys.tables t JOIN sys.schemas s ON s.schema_id=t.schema_id
JOIN sys.partitions p ON p.object_id=t.object_id AND p.index_id IN (0,1)
WHERE t.is_ms_shipped=0 GROUP BY s.name,t.name ORDER BY s.name,t.name;
PRINT '=== TABLE AND VIEW COLUMNS ===';
SELECT s.name AS schema_name,o.name AS object_name,c.column_id,c.name AS column_name,
       ty.name AS data_type,c.max_length AS max_length_bytes,c.precision,c.scale,
       c.is_nullable,c.is_identity,c.is_computed
FROM sys.objects o JOIN sys.schemas s ON s.schema_id=o.schema_id
JOIN sys.columns c ON c.object_id=o.object_id JOIN sys.types ty ON ty.user_type_id=c.user_type_id
WHERE o.type IN ('U','V') AND o.is_ms_shipped=0 ORDER BY s.name,o.name,c.column_id;
PRINT '=== PRIMARY AND UNIQUE KEYS ===';
SELECT s.name AS schema_name,t.name AS table_name,k.name AS key_name,k.type_desc,
       ic.key_ordinal,c.name AS column_name
FROM sys.key_constraints k JOIN sys.tables t ON t.object_id=k.parent_object_id
JOIN sys.schemas s ON s.schema_id=t.schema_id
JOIN sys.index_columns ic ON ic.object_id=t.object_id AND ic.index_id=k.unique_index_id AND ic.key_ordinal>0
JOIN sys.columns c ON c.object_id=t.object_id AND c.column_id=ic.column_id
WHERE t.is_ms_shipped=0 ORDER BY s.name,t.name,k.name,ic.key_ordinal;
PRINT '=== FOREIGN KEYS ===';
SELECT ps.name AS parent_schema,pt.name AS parent_table,f.name AS fk_name,pc.name AS parent_column,
       rs.name AS referenced_schema,rt.name AS referenced_table,rc.name AS referenced_column,
       fc.constraint_column_id,f.is_disabled,f.is_not_trusted
FROM sys.foreign_keys f JOIN sys.foreign_key_columns fc ON fc.constraint_object_id=f.object_id
JOIN sys.tables pt ON pt.object_id=f.parent_object_id JOIN sys.schemas ps ON ps.schema_id=pt.schema_id
JOIN sys.tables rt ON rt.object_id=f.referenced_object_id JOIN sys.schemas rs ON rs.schema_id=rt.schema_id
JOIN sys.columns pc ON pc.object_id=pt.object_id AND pc.column_id=fc.parent_column_id
JOIN sys.columns rc ON rc.object_id=rt.object_id AND rc.column_id=fc.referenced_column_id
ORDER BY ps.name,pt.name,f.name,fc.constraint_column_id;
PRINT '=== CHECK CONSTRAINTS (NAMES / TRUST STATE) ===';
SELECT s.name AS schema_name,t.name AS table_name,c.name AS constraint_name,c.is_disabled,c.is_not_trusted
FROM sys.check_constraints c JOIN sys.tables t ON t.object_id=c.parent_object_id
JOIN sys.schemas s ON s.schema_id=t.schema_id ORDER BY s.name,t.name,c.name;
PRINT '=== INDEXES ===';
SELECT s.name AS schema_name,t.name AS table_name,i.name AS index_name,i.type_desc,
       i.is_unique,i.is_primary_key,i.is_disabled
FROM sys.tables t JOIN sys.schemas s ON s.schema_id=t.schema_id
JOIN sys.indexes i ON i.object_id=t.object_id
WHERE t.is_ms_shipped=0 AND i.index_id>0 ORDER BY s.name,t.name,i.index_id;
PRINT '=== STATIC OBJECT DEPENDENCIES (NOT EXHAUSTIVE) ===';
SELECT OBJECT_SCHEMA_NAME(d.referencing_id) AS referencing_schema,OBJECT_NAME(d.referencing_id) AS referencing_object,
       d.referenced_server_name,d.referenced_database_name,d.referenced_schema_name,d.referenced_entity_name
FROM sys.sql_expression_dependencies d JOIN sys.objects o ON o.object_id=d.referencing_id
WHERE o.is_ms_shipped=0 ORDER BY referencing_schema,referencing_object,d.referenced_entity_name;
GO
USE [NovaTrade_OLTP];
GO
PRINT '######## NovaTrade_OLTP ########';
PRINT '=== OBJECT INVENTORY ===';
SELECT DB_NAME() AS database_name, s.name AS schema_name, o.name AS object_name, o.type_desc
FROM sys.objects o JOIN sys.schemas s ON s.schema_id=o.schema_id
WHERE o.is_ms_shipped=0 AND o.type IN ('U','V','P','FN','IF','TF','TR','SN','SO')
ORDER BY s.name,o.type_desc,o.name;
PRINT '=== TABLE ROW COUNT ESTIMATES (CATALOG, NO DATA SCAN) ===';
SELECT s.name AS schema_name,t.name AS table_name,SUM(p.rows) AS estimated_rows
FROM sys.tables t JOIN sys.schemas s ON s.schema_id=t.schema_id
JOIN sys.partitions p ON p.object_id=t.object_id AND p.index_id IN (0,1)
WHERE t.is_ms_shipped=0 GROUP BY s.name,t.name ORDER BY s.name,t.name;
PRINT '=== TABLE AND VIEW COLUMNS ===';
SELECT s.name AS schema_name,o.name AS object_name,c.column_id,c.name AS column_name,
       ty.name AS data_type,c.max_length AS max_length_bytes,c.precision,c.scale,
       c.is_nullable,c.is_identity,c.is_computed
FROM sys.objects o JOIN sys.schemas s ON s.schema_id=o.schema_id
JOIN sys.columns c ON c.object_id=o.object_id JOIN sys.types ty ON ty.user_type_id=c.user_type_id
WHERE o.type IN ('U','V') AND o.is_ms_shipped=0 ORDER BY s.name,o.name,c.column_id;
PRINT '=== PRIMARY AND UNIQUE KEYS ===';
SELECT s.name AS schema_name,t.name AS table_name,k.name AS key_name,k.type_desc,
       ic.key_ordinal,c.name AS column_name
FROM sys.key_constraints k JOIN sys.tables t ON t.object_id=k.parent_object_id
JOIN sys.schemas s ON s.schema_id=t.schema_id
JOIN sys.index_columns ic ON ic.object_id=t.object_id AND ic.index_id=k.unique_index_id AND ic.key_ordinal>0
JOIN sys.columns c ON c.object_id=t.object_id AND c.column_id=ic.column_id
WHERE t.is_ms_shipped=0 ORDER BY s.name,t.name,k.name,ic.key_ordinal;
PRINT '=== FOREIGN KEYS ===';
SELECT ps.name AS parent_schema,pt.name AS parent_table,f.name AS fk_name,pc.name AS parent_column,
       rs.name AS referenced_schema,rt.name AS referenced_table,rc.name AS referenced_column,
       fc.constraint_column_id,f.is_disabled,f.is_not_trusted
FROM sys.foreign_keys f JOIN sys.foreign_key_columns fc ON fc.constraint_object_id=f.object_id
JOIN sys.tables pt ON pt.object_id=f.parent_object_id JOIN sys.schemas ps ON ps.schema_id=pt.schema_id
JOIN sys.tables rt ON rt.object_id=f.referenced_object_id JOIN sys.schemas rs ON rs.schema_id=rt.schema_id
JOIN sys.columns pc ON pc.object_id=pt.object_id AND pc.column_id=fc.parent_column_id
JOIN sys.columns rc ON rc.object_id=rt.object_id AND rc.column_id=fc.referenced_column_id
ORDER BY ps.name,pt.name,f.name,fc.constraint_column_id;
PRINT '=== CHECK CONSTRAINTS (NAMES / TRUST STATE) ===';
SELECT s.name AS schema_name,t.name AS table_name,c.name AS constraint_name,c.is_disabled,c.is_not_trusted
FROM sys.check_constraints c JOIN sys.tables t ON t.object_id=c.parent_object_id
JOIN sys.schemas s ON s.schema_id=t.schema_id ORDER BY s.name,t.name,c.name;
PRINT '=== INDEXES ===';
SELECT s.name AS schema_name,t.name AS table_name,i.name AS index_name,i.type_desc,
       i.is_unique,i.is_primary_key,i.is_disabled
FROM sys.tables t JOIN sys.schemas s ON s.schema_id=t.schema_id
JOIN sys.indexes i ON i.object_id=t.object_id
WHERE t.is_ms_shipped=0 AND i.index_id>0 ORDER BY s.name,t.name,i.index_id;
PRINT '=== STATIC OBJECT DEPENDENCIES (NOT EXHAUSTIVE) ===';
SELECT OBJECT_SCHEMA_NAME(d.referencing_id) AS referencing_schema,OBJECT_NAME(d.referencing_id) AS referencing_object,
       d.referenced_server_name,d.referenced_database_name,d.referenced_schema_name,d.referenced_entity_name
FROM sys.sql_expression_dependencies d JOIN sys.objects o ON o.object_id=d.referencing_id
WHERE o.is_ms_shipped=0 ORDER BY referencing_schema,referencing_object,d.referenced_entity_name;
GO
USE [NovaTrade_DW];
GO
PRINT '######## NovaTrade_DW ########';
PRINT '=== OBJECT INVENTORY ===';
SELECT DB_NAME() AS database_name, s.name AS schema_name, o.name AS object_name, o.type_desc
FROM sys.objects o JOIN sys.schemas s ON s.schema_id=o.schema_id
WHERE o.is_ms_shipped=0 AND o.type IN ('U','V','P','FN','IF','TF','TR','SN','SO')
ORDER BY s.name,o.type_desc,o.name;
PRINT '=== TABLE ROW COUNT ESTIMATES (CATALOG, NO DATA SCAN) ===';
SELECT s.name AS schema_name,t.name AS table_name,SUM(p.rows) AS estimated_rows
FROM sys.tables t JOIN sys.schemas s ON s.schema_id=t.schema_id
JOIN sys.partitions p ON p.object_id=t.object_id AND p.index_id IN (0,1)
WHERE t.is_ms_shipped=0 GROUP BY s.name,t.name ORDER BY s.name,t.name;
PRINT '=== TABLE AND VIEW COLUMNS ===';
SELECT s.name AS schema_name,o.name AS object_name,c.column_id,c.name AS column_name,
       ty.name AS data_type,c.max_length AS max_length_bytes,c.precision,c.scale,
       c.is_nullable,c.is_identity,c.is_computed
FROM sys.objects o JOIN sys.schemas s ON s.schema_id=o.schema_id
JOIN sys.columns c ON c.object_id=o.object_id JOIN sys.types ty ON ty.user_type_id=c.user_type_id
WHERE o.type IN ('U','V') AND o.is_ms_shipped=0 ORDER BY s.name,o.name,c.column_id;
PRINT '=== PRIMARY AND UNIQUE KEYS ===';
SELECT s.name AS schema_name,t.name AS table_name,k.name AS key_name,k.type_desc,
       ic.key_ordinal,c.name AS column_name
FROM sys.key_constraints k JOIN sys.tables t ON t.object_id=k.parent_object_id
JOIN sys.schemas s ON s.schema_id=t.schema_id
JOIN sys.index_columns ic ON ic.object_id=t.object_id AND ic.index_id=k.unique_index_id AND ic.key_ordinal>0
JOIN sys.columns c ON c.object_id=t.object_id AND c.column_id=ic.column_id
WHERE t.is_ms_shipped=0 ORDER BY s.name,t.name,k.name,ic.key_ordinal;
PRINT '=== FOREIGN KEYS ===';
SELECT ps.name AS parent_schema,pt.name AS parent_table,f.name AS fk_name,pc.name AS parent_column,
       rs.name AS referenced_schema,rt.name AS referenced_table,rc.name AS referenced_column,
       fc.constraint_column_id,f.is_disabled,f.is_not_trusted
FROM sys.foreign_keys f JOIN sys.foreign_key_columns fc ON fc.constraint_object_id=f.object_id
JOIN sys.tables pt ON pt.object_id=f.parent_object_id JOIN sys.schemas ps ON ps.schema_id=pt.schema_id
JOIN sys.tables rt ON rt.object_id=f.referenced_object_id JOIN sys.schemas rs ON rs.schema_id=rt.schema_id
JOIN sys.columns pc ON pc.object_id=pt.object_id AND pc.column_id=fc.parent_column_id
JOIN sys.columns rc ON rc.object_id=rt.object_id AND rc.column_id=fc.referenced_column_id
ORDER BY ps.name,pt.name,f.name,fc.constraint_column_id;
PRINT '=== CHECK CONSTRAINTS (NAMES / TRUST STATE) ===';
SELECT s.name AS schema_name,t.name AS table_name,c.name AS constraint_name,c.is_disabled,c.is_not_trusted
FROM sys.check_constraints c JOIN sys.tables t ON t.object_id=c.parent_object_id
JOIN sys.schemas s ON s.schema_id=t.schema_id ORDER BY s.name,t.name,c.name;
PRINT '=== INDEXES ===';
SELECT s.name AS schema_name,t.name AS table_name,i.name AS index_name,i.type_desc,
       i.is_unique,i.is_primary_key,i.is_disabled
FROM sys.tables t JOIN sys.schemas s ON s.schema_id=t.schema_id
JOIN sys.indexes i ON i.object_id=t.object_id
WHERE t.is_ms_shipped=0 AND i.index_id>0 ORDER BY s.name,t.name,i.index_id;
PRINT '=== STATIC OBJECT DEPENDENCIES (NOT EXHAUSTIVE) ===';
SELECT OBJECT_SCHEMA_NAME(d.referencing_id) AS referencing_schema,OBJECT_NAME(d.referencing_id) AS referencing_object,
       d.referenced_server_name,d.referenced_database_name,d.referenced_schema_name,d.referenced_entity_name
FROM sys.sql_expression_dependencies d JOIN sys.objects o ON o.object_id=d.referencing_id
WHERE o.is_ms_shipped=0 ORDER BY referencing_schema,referencing_object,d.referenced_entity_name;
GO
PRINT 'REFERENCE 08 COMPLETE';
GO
