declare global {
  namespace PrismaJson {
    type VendorOperatingHour = {
      day: string;
      startTime: string;
      endTime: string;
    };
    type VendorOperatingHours = VendorOperatingHour[];
  }
}

export { PrismaJson };
