-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Aug 13, 2025 at 06:44 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `folder_explorer`
--

-- --------------------------------------------------------

--
-- Table structure for table `files`
--

CREATE TABLE `files` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `folder_id` int(11) NOT NULL,
  `size` bigint(20) DEFAULT 0,
  `extension` varchar(10) DEFAULT NULL,
  `file_path` varchar(500) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `files`
--

INSERT INTO `files` (`id`, `name`, `folder_id`, `size`, `extension`, `file_path`, `created_at`, `updated_at`) VALUES
(13, 'wuthering-waves-phrolova-ultimate-animation.jpg', 11, 665405, 'jpg', '1754976919284_wuthering-waves-phrolova-ultimate-animation.jpg', '2025-08-12 05:35:19', '2025-08-12 05:35:19'),
(14, 'images.jpeg', 19, 10714, 'jpeg', '1754976995758_images.jpeg', '2025-08-12 05:36:35', '2025-08-12 05:36:35'),
(15, 'dc8acfd0c00287455031f85580ed8cf06077_1280x720.jpg', 18, 147895, 'jpg', '1754977031309_dc8acfd0c00287455031f85580ed8cf06077_1280x720.jpg', '2025-08-12 05:37:11', '2025-08-12 05:37:11'),
(16, 'app.js', 14, 25, 'js', '1754977231096_app.js', '2025-08-12 05:40:31', '2025-08-12 05:40:31'),
(17, 'package.json', 14, 92, 'json', '1754977236888_package.json', '2025-08-12 05:40:36', '2025-08-12 05:40:36'),
(18, 'Proposal.pdf', 11, 15845, 'pdf', '1754977370414_Proposal.pdf', '2025-08-12 05:42:50', '2025-08-12 05:42:50'),
(19, 'Proposal.pdf', 9, 15845, 'pdf', '1754977382467_Proposal.pdf', '2025-08-12 05:43:02', '2025-08-12 05:43:02'),
(20, 'Meeting.docx', 9, 13492, 'docx', '1754977385316_Meeting.docx', '2025-08-12 05:43:05', '2025-08-12 05:43:05');

-- --------------------------------------------------------

--
-- Table structure for table `folders`
--

CREATE TABLE `folders` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `parent_id` int(11) DEFAULT NULL,
  `path` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `folders`
--

INSERT INTO `folders` (`id`, `name`, `parent_id`, `path`, `created_at`, `updated_at`) VALUES
(1, 'Documents', NULL, '/Documents', '2025-08-12 02:28:15', '2025-08-12 02:28:15'),
(2, 'Pictures', NULL, '/Pictures', '2025-08-12 02:28:15', '2025-08-12 02:28:15'),
(3, 'Music', NULL, '/Music', '2025-08-12 02:28:15', '2025-08-12 02:28:15'),
(4, 'Videos', NULL, '/Videos', '2025-08-12 02:28:15', '2025-08-12 02:28:15'),
(5, 'Downloads', NULL, '/Downloads', '2025-08-12 02:28:15', '2025-08-12 02:28:15'),
(6, 'Work', 1, '/Documents/Work', '2025-08-12 02:28:15', '2025-08-12 02:28:15'),
(7, 'Personal', 1, '/Documents/Personal', '2025-08-12 02:28:15', '2025-08-12 02:28:15'),
(8, 'Projects', 1, '/Documents/Projects', '2025-08-12 02:28:15', '2025-08-12 02:28:15'),
(9, 'Reports', 6, '/Documents/Work/Reports', '2025-08-12 02:28:15', '2025-08-12 02:28:15'),
(10, 'Presentations', 6, '/Documents/Work/Presentations', '2025-08-12 02:28:15', '2025-08-12 02:28:15'),
(11, 'Contracts', 6, '/Documents/Work/Contracts', '2025-08-12 02:28:15', '2025-08-12 02:28:15'),
(12, 'Web Development', 8, '/Documents/Projects/Web Development', '2025-08-12 02:28:15', '2025-08-12 02:28:15'),
(13, 'Mobile Apps', 8, '/Documents/Projects/Mobile Apps', '2025-08-12 02:28:15', '2025-08-12 02:28:15'),
(14, 'Data Science', 8, '/Documents/Projects/Data Science', '2025-08-12 02:28:15', '2025-08-12 02:28:15'),
(15, 'React Projects', 12, '/Documents/Projects/Web Development/React Projects', '2025-08-12 02:28:15', '2025-08-12 03:17:04'),
(16, 'Vue Projects', 12, '/Documents/Projects/Web Development/Vue Projects', '2025-08-12 02:28:15', '2025-08-12 03:17:04'),
(17, 'Node.js APIs', 12, '/Documents/Projects/Web Development/Node.js APIs', '2025-08-12 02:28:15', '2025-08-12 03:17:04'),
(18, 'Vacation 2023', 2, '/Pictures/Vacation 2023', '2025-08-12 02:28:15', '2025-08-12 02:28:15'),
(19, 'Family', 2, '/Pictures/Family', '2025-08-12 02:28:15', '2025-08-12 02:28:15'),
(20, 'Screenshots', 2, '/Pictures/Screenshots', '2025-08-12 02:28:15', '2025-08-12 02:28:15'),
(21, 'Rock', 3, '/Music/Rock', '2025-08-12 02:28:15', '2025-08-12 02:28:15'),
(22, 'Jazz', 3, '/Music/Jazz', '2025-08-12 02:28:15', '2025-08-12 02:28:15'),
(23, 'Classical', 3, '/Music/Classical', '2025-08-12 02:28:15', '2025-08-12 02:28:15'),
(24, 'API', 17, '/Documents/Projects/Web Development/Node.js APIs/API', '2025-08-12 03:20:08', '2025-08-12 03:23:33');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `files`
--
ALTER TABLE `files`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_files_folder_id` (`folder_id`);

--
-- Indexes for table `folders`
--
ALTER TABLE `folders`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_folders_parent_id` (`parent_id`),
  ADD KEY `idx_folders_path` (`path`(255));

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `files`
--
ALTER TABLE `files`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT for table `folders`
--
ALTER TABLE `folders`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=25;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `files`
--
ALTER TABLE `files`
  ADD CONSTRAINT `files_ibfk_1` FOREIGN KEY (`folder_id`) REFERENCES `folders` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `folders`
--
ALTER TABLE `folders`
  ADD CONSTRAINT `folders_ibfk_1` FOREIGN KEY (`parent_id`) REFERENCES `folders` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
