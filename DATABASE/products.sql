-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Jul 29, 2026 at 03:45 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `bakery_ola`
--

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

DROP TABLE IF EXISTS `products`;
CREATE TABLE `products` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `image_url` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`id`, `name`, `price`, `image_url`) VALUES
-- Cheesecake
(1, 'New York Classic Cheesecake', 65000.00, 'assets/images/products/ny_cheesecake.jpg'),
(2, 'Premium Strawberry Cheesecake', 75000.00, 'assets/images/products/strawberry_cheesecake.jpg'),
(3, 'Basque Burnt Cheesecake Slice', 55000.00, 'assets/images/products/basque_burnt.jpg'),
(4, 'Wild Blueberry Cheesecake', 68000.00, 'assets/images/products/blueberry_cheesecake.jpg'),
(5, 'Kyoto Matcha Cheesecake', 72000.00, 'assets/images/products/matcha_cheesecake.jpg'),
(6, 'Belgian Chocolate Cheesecake', 70000.00, 'assets/images/products/chocolate_cheesecake.jpg'),
(7, 'Oreo Cookies & Cream Cheesecake', 65000.00, 'assets/images/products/oreo_cheesecake.jpg'),
(8, 'Zesty Lemon Cheesecake', 60000.00, 'assets/images/products/lemon_cheesecake.jpg'),
(9, 'Salted Caramel Macchiato Cheesecake', 72000.00, 'assets/images/products/caramel_cheesecake.jpg'),
(10, 'Lotus Biscoff Dream Cheesecake', 75000.00, 'assets/images/products/biscoff_cheesecake.jpg'),

-- Donat
(11, 'Donat Mochi Pandan', 15000.00, 'assets/images/products/donat_mochi.jpg'),
(12, 'Donat Kentang Gula Halus', 12000.00, 'assets/images/products/donat_kentang.jpg'),
(13, 'Donat Meises Coklat Klasik', 14000.00, 'assets/images/products/donat_meises.jpg'),
(14, 'Donat Glaze Vanilla', 12000.00, 'assets/images/products/donat_glaze.jpg'),
(15, 'Donat Matcha Almond Crunch', 18000.00, 'assets/images/products/donat_matcha.jpg'),
(16, 'Donat Strawberry Sprinkles', 16000.00, 'assets/images/products/donat_strawberry.jpg'),
(17, 'Donat Tiramisu Cream', 20000.00, 'assets/images/products/donat_tiramisu.jpg'),
(18, 'Donat Keju Susu Lumer', 18000.00, 'assets/images/products/donat_keju.jpg'),
(19, 'Bomboloni Nutella', 25000.00, 'assets/images/products/bomboloni_nutella.jpg'),
(20, 'Donat Kacang Coklat Karamel', 18000.00, 'assets/images/products/donat_kacang.jpg'),

-- Korean & Custom Cake
(21, 'Korean Bento Cake Vanilla', 50000.00, 'assets/images/products/bento_cake.jpg'),
(22, 'Korean Strawberry Shortcake Mini', 65000.00, 'assets/images/products/korean_strawberry.jpg'),
(23, 'Vintage Heart Cake Chocolate', 75000.00, 'assets/images/products/vintage_heart.jpg'),
(24, 'Minimalist Lettering Cake', 60000.00, 'assets/images/products/minimalist_cake.jpg'),
(25, 'Taro Cream Cake Slice', 55000.00, 'assets/images/products/taro_cake.jpg'),
(26, 'Choco Hazelnut Korean Cake', 70000.00, 'assets/images/products/hazelnut_cake.jpg'),
(27, 'Earl Grey Chiffon Cake', 55000.00, 'assets/images/products/earl_grey_chiffon.jpg'),
(28, 'Mango Fresh Cream Cake', 65000.00, 'assets/images/products/mango_cake.jpg'),
(29, 'Oreo Drip Cake Mini', 68000.00, 'assets/images/products/oreo_drip.jpg'),
(30, 'Peach Yogurt Cake', 62000.00, 'assets/images/products/peach_yogurt.jpg'),

-- Cookies
(31, 'Signature Choco Lava Cookies', 30000.00, 'assets/images/products/choco_lava_cookie.jpg'),
(32, 'Soft Baked Choco Chip', 25000.00, 'assets/images/products/soft_choco_chip.jpg'),
(33, 'Matcha White Choco Cookies', 32000.00, 'assets/images/products/matcha_cookie.jpg'),
(34, 'Red Velvet Cream Cheese Cookies', 35000.00, 'assets/images/products/red_velvet_cookie.jpg'),
(35, 'Premium Macadamia Nut Cookies', 40000.00, 'assets/images/products/macadamia_cookie.jpg'),
(36, 'Oatmeal Raisin Cinnamon Cookies', 28000.00, 'assets/images/products/oatmeal_cookie.jpg'),
(37, 'Double Chocolate Fudge', 30000.00, 'assets/images/products/double_choco_cookie.jpg'),
(38, 'Biscoff Smores Cookies', 35000.00, 'assets/images/products/biscoff_smores.jpg'),
(39, 'Chunky Peanut Butter Cookies', 28000.00, 'assets/images/products/peanut_butter_cookie.jpg'),
(40, 'Almond Crispy Thin Cookies', 45000.00, 'assets/images/products/almond_crispy.jpg'),

-- Roti & Pastry
(41, 'Roti Manis Coklat Lumer', 15000.00, 'assets/images/products/roti_coklat.jpg'),
(42, 'Roti Manis Keju Kraft', 16000.00, 'assets/images/products/roti_keju.jpg'),
(43, 'Classic French Butter Croissant', 25000.00, 'assets/images/products/butter_croissant.jpg'),
(44, 'Pain au Chocolat', 30000.00, 'assets/images/products/pain_au_chocolat.jpg'),
(45, 'Twice Baked Almond Croissant', 35000.00, 'assets/images/products/almond_croissant.jpg'),
(46, 'Classic Cinnamon Roll', 25000.00, 'assets/images/products/cinnamon_roll.jpg'),
(47, 'Pecan Caramel Cinnamon Roll', 32000.00, 'assets/images/products/caramel_roll.jpg'),
(48, 'Roti Sisir Mentega Wisman', 25000.00, 'assets/images/products/roti_sisir.jpg'),
(49, 'Roti Sobek Coklat Keju Premium', 45000.00, 'assets/images/products/roti_sobek.jpg'),
(50, 'Korean Garlic Cheese Bread', 35000.00, 'assets/images/products/garlic_bread.jpg');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `products`
--
ALTER TABLE `products`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=51;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;