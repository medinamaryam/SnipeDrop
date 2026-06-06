-- ==========================================
-- SNIPEDROP DATABASE BACKUP FOR phpMyAdmin
-- For Academic Assignment & Demo Purpose
-- ==========================================

-- Create Database if not exists
CREATE DATABASE IF NOT EXISTS `snipedrop_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `snipedrop_db`;

-- ------------------------------------------
-- 1. Table structure for `users`
-- ------------------------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` VARCHAR(50) NOT NULL,
  `email` VARCHAR(150) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `full_name` VARCHAR(100) NOT NULL,
  `role` ENUM('buyer', 'seller', 'admin') DEFAULT 'buyer',
  `is_premium` TINYINT(1) DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping seed data for `users`
INSERT INTO `users` (`id`, `email`, `password`, `full_name`, `role`, `is_premium`) VALUES
('user_buyer', 'buyer@snipedrop.com', 'buyer123', 'Buyer Medina', 'buyer', 0),
('user_admin', 'admin@snipedrop.com', 'admin123', 'Admin Studio', 'admin', 1);


-- ------------------------------------------
-- 2. Table structure for `thrift_drops`
-- ------------------------------------------
DROP TABLE IF EXISTS `thrift_drops`;
CREATE TABLE `thrift_drops` (
  `id` VARCHAR(50) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `brand` VARCHAR(100) NOT NULL,
  `category` VARCHAR(50) NOT NULL,
  `size` VARCHAR(15) NOT NULL,
  `condition_info` VARCHAR(100) NOT NULL,
  `price_rp` INT NOT NULL,
  `image_url` VARCHAR(500) DEFAULT NULL,
  `drop_time` VARCHAR(50) NOT NULL,
  `is_claimed` TINYINT(1) DEFAULT 0,
  `tags` VARCHAR(255) DEFAULT '',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping seed data for `thrift_drops`
INSERT INTO `thrift_drops` (`id`, `title`, `brand`, `category`, `size`, `condition_info`, `price_rp`, `image_url`, `drop_time`, `is_claimed`, `tags`) VALUES
('drop_1', 'Vintage 1992 Carhartt Canvas Active Jacket', 'Carhartt', 'jackets', 'XL', '9.4/10 Vintage Fade', 850000, 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&q=80&w=600', '2026-06-01T14:40:00.000Z', 0, 'Detroit, Canvas, Grunge, Y2K Workwear'),
('drop_2', '1994 Nike Single-Stitch Embroidered Crewneck', 'Nike', 'sweaters', 'L', '9.0/10 Excellent', 420000, 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&q=80&w=600', '2026-06-01T14:50:00.000Z', 0, 'Center Swoosh, USA Made, Athletic'),
('drop_3', 'Retro Levi\'s 501 Big E Selvedge Corduroy', 'Levi\'s', 'pants', '32/34', '9.8/10 Deadstock Condition', 550000, 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&q=80&w=600', '2026-06-01T14:35:00.000Z', 0, 'Corduroy, Red Tab, 90s Relaxed'),
('drop_4', 'Air Jordan 1 Retro High OG Bred Royal', 'Jordan', 'sneakers', 'US 10 / 44', '9.2/10 OG All', 1850000, 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&q=80&w=600', '2026-06-01T15:00:00.000Z', 0, 'High Top, Jumpman, Leather'),
('drop_5', 'Vintage 1991 Harley-Davidson 3D Emblem Tee', 'Harley-Davidson', 'tees', 'M', '8.8/10 Beautiful Faded Black', 950000, 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=600', '2026-06-01T15:30:00.000Z', 0, '3D Emblem, Single Stitch, Biker Culture'),
('drop_6', 'Vintage Patagonia Synchilla Fleece Snap-T', 'Patagonia', 'sweaters', 'S', '9.5/10 Ultra Soft', 680000, 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&q=80&w=600', '2026-06-01T14:15:00.000Z', 0, 'Synchilla, Outdoor, Retro Snap');


-- ------------------------------------------
-- 3. Table structure for `direct_orders`
-- ------------------------------------------
DROP TABLE IF EXISTS `direct_orders`;
CREATE TABLE `direct_orders` (
  `order_id` VARCHAR(100) NOT NULL,
  `user_id` VARCHAR(50) DEFAULT 'user_buyer',
  `drop_item_id` VARCHAR(50) NOT NULL,
  `amount` INT NOT NULL,
  `payment_method` VARCHAR(50) DEFAULT 'Midtrans Sandbox',
  `payment_status` ENUM('unpaid', 'pending', 'paid', 'failed') DEFAULT 'unpaid',
  `booking_notes` TEXT DEFAULT NULL,
  `voucher_code` VARCHAR(50) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`order_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping seed data for `direct_orders`
INSERT INTO `direct_orders` (`order_id`, `user_id`, `drop_item_id`, `amount`, `payment_method`, `payment_status`, `booking_notes`, `voucher_code`) VALUES
('SNIPE-drop_3-1724734891', 'user_buyer', 'drop_3', 550000, 'Midtrans Sandbox', 'paid', 'Thrift Hunt Instant Lock', 'SD-SLOT-892401');


-- ------------------------------------------
-- 4. Table structure for `midtrans_credentials`
-- ------------------------------------------
DROP TABLE IF EXISTS `midtrans_credentials`;
CREATE TABLE `midtrans_credentials` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` VARCHAR(100) NOT NULL,
  `client_key` VARCHAR(100) NOT NULL,
  `server_key` VARCHAR(100) NOT NULL,
  `environment` VARCHAR(20) DEFAULT 'sandbox'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping seed data for `midtrans_credentials`
INSERT INTO `midtrans_credentials` (`merchant_id`, `client_key`, `server_key`, `environment`) VALUES
('M763988324', 'Mid-client-l_YA0OuWrH8a-RAy', 'Mid-server-Gzi-SzwxSaOkVJgPnZQ3M9_w', 'sandbox');
