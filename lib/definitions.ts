// lib/definitions.ts

// Copas values Enum SportType dari schema.prisma lo
// Pastikan sama persis tulisannya ya!
export enum SportType {
  FUTSAL = "FUTSAL",
  BASKETBALL = "BASKETBALL",
  BADMINTON = "BADMINTON",
  TENNIS = "TENNIS",
  VOLLEYBALL = "VOLLEYBALL",
  // Tambahin tipe lain kalo ada di schema lo
}

// Bikin tipe Amenities manual atau pake Pick kalo mau (tapi manual lebih aman buat client)
export type Amenities = {
  id: string;
  name: string;
  // property lain kalo ada
};