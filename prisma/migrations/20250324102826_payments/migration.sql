/*
  Warnings:

  - A unique constraint covering the columns `[paymentOrderId]` on the table `Order` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `order` ADD COLUMN `commissionRate` DOUBLE NULL DEFAULT 0.1,
    ADD COLUMN `paymentOrderId` VARCHAR(191) NULL,
    ADD COLUMN `paymentStatus` ENUM('PENDING', 'SUCCESS', 'FAILED') NULL,
    MODIFY `paymentMethod` ENUM('COD', 'ONLINE') NOT NULL;

-- CreateTable
CREATE TABLE `VendorPayout` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `orderId` INTEGER NOT NULL,
    `vendorId` INTEGER NOT NULL,
    `amount` DOUBLE NOT NULL,
    `status` ENUM('PENDING', 'PAID', 'FAILED') NOT NULL DEFAULT 'PENDING',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `Order_paymentOrderId_key` ON `Order`(`paymentOrderId`);

-- AddForeignKey
ALTER TABLE `VendorPayout` ADD CONSTRAINT `VendorPayout_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `Order`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `VendorPayout` ADD CONSTRAINT `VendorPayout_vendorId_fkey` FOREIGN KEY (`vendorId`) REFERENCES `Vendor`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
