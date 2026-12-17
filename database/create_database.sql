USE [master];
GO
IF DB_ID(N'VelvetPaperDB') IS NULL
BEGIN
    CREATE DATABASE [VelvetPaperDB];
END;
GO
