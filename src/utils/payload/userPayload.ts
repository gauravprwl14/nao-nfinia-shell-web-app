

const userIdentityKey = process.env.NEXT_PUBLIC_CLIENT_IDENTITY_KEY ||   "UzJzb1lFT0gzaUdCQ3MyMU8yZmRSUT09";

export const UserPayload = JSON.stringify(
  {
    user: {
      identityKey: userIdentityKey,
    },

    // customers: [
    //   {
    //     customerId: "322687",
    //     name: {
    //       first: "Minal",
    //       middle: "H",
    //       last: "Gupta",
    //       suffix: "",
    //     },
    //     dateOfBirth: "1981-07-05",
    //     taxId: "608767371",
    //     ssn: "608767371",
    //     email: [
    //       {
    //         email: "minalg27@gmail.com",
    //         tyfoneExtension: {
    //           type: "Email1",
    //           isPrimary: false,
    //           coreEmailId: "1",
    //         },
    //       },
    //       {
    //         email: "sribindhu.dyavanapelli@tyfone.com",
    //         tyfoneExtension: {
    //           type: "Email2",
    //           isPrimary: true,
    //           coreEmailId: "2",
    //         },
    //       },
    //     ],
    //     addresses: [
    //       {
    //         line1: "20171 RANCHO BELLA VIS",
    //         line2: "",
    //         city: "SARATOGA",
    //         state: "CA",
    //         postalCode: "90001",
    //         country: "US",
    //         type: "Mailing",
    //         tyfoneExtension: {
    //           isPrimary: true,
    //           coreAddressId: "876393",
    //         },
    //       },
    //     ],
    //     telephones: [
    //       {
    //         type: "Business",
    //         country: "+1",
    //         number: "408-707-0036",
    //         tyfoneExtension: {
    //           isPrimary: false,
    //           coreTelephoneId: "1",
    //         },
    //       },
    //       {
    //         type: "Business",
    //         country: "+1",
    //         number: "408-707-0035",
    //         tyfoneExtension: {
    //           isPrimary: false,
    //           coreTelephoneId: "2",
    //         },
    //       },
    //       {
    //         type: "Cellular",
    //         country: "+1",
    //         number: "949-463-8211",
    //         tyfoneExtension: {
    //           isPrimary: false,
    //           coreTelephoneId: "1",
    //         },
    //       },
    //       {
    //         type: "Cellular",
    //         country: "+1",
    //         number: "408-707-0036",
    //         tyfoneExtension: {
    //           isPrimary: false,
    //           coreTelephoneId: "2",
    //         },
    //       },
    //       {
    //         type: "Cellular",
    //         country: "+1",
    //         number: "408-483-1930",
    //         tyfoneExtension: {
    //           isPrimary: false,
    //           coreTelephoneId: "3",
    //         },
    //       },
    //       {
    //         type: "Cellular",
    //         country: "+1",
    //         number: "503-773-9050",
    //         tyfoneExtension: {
    //           isPrimary: true,
    //           coreTelephoneId: "4",
    //         },
    //       },
    //       {
    //         type: "Home",
    //         country: "+1",
    //         number: "949-463-8211",
    //         tyfoneExtension: {
    //           isPrimary: false,
    //           coreTelephoneId: "1",
    //         },
    //       },
    //     ],
    //     tyfoneExtension: {
    //       nfiniaId: "5039c326_3ac8_482c_8b70_70bc3afab824",
    //       ownership: "Primary",
    //       eligibility: {
    //         type: "CORPORATE_PARTNER",
    //         employer: "CU Management",
    //       },
    //       employment: [
    //         {
    //           employerName: "Starone",
    //         },
    //       ],
    //       secretIdentifier: "Hawaii",
    //       kycDocuments: [
    //         {
    //           documentType: "DRIVER_LICENSE",
    //           externalVerificationId: "B8606358",
    //         },
    //       ],
    //     },
    //     customerAccountResponse: [
    //       {
    //         accountId: "1",
    //         accountType: "Regular Deposit",
    //         displayName: "POD Savings Account",
    //         productId: "204109",
    //         availaibleBalance: "500.50",
    //         interestRate: "3.200",
    //         membershipId: "124813200",
    //         accountSuffix: "6",
    //       },
    //       {
    //         accountId: "2",
    //         accountType: "Share Draft",
    //         displayName: "Checking Account",
    //         productId: "204065",
    //         availaibleBalance: "27505.54",
    //         interestRate: "0.100",
    //         membershipId: "124813200",
    //         accountSuffix: "2",
    //       },
    //     ],
    //     membershipDate: "11-04-2019",
    //   },
    // ],
    // customer: {
    //   customerId: "322687",
    //   name: {
    //     first: "Minal",
    //     middle: "H",
    //     last: "Gupta",
    //     suffix: "",
    //   },
    //   dateOfBirth: "1981-07-05",
    //   taxId: "608767371",
    //   ssn: "608767371",
    //   email: [
    //     {
    //       email: "minalg27@gmail.com",
    //       tyfoneExtension: {
    //         type: "Email1",
    //         isPrimary: false,
    //         coreEmailId: "1",
    //       },
    //     },
    //     {
    //       email: "sribindhu.dyavanapelli@tyfone.com",
    //       tyfoneExtension: {
    //         type: "Email2",
    //         isPrimary: true,
    //         coreEmailId: "2",
    //       },
    //     },
    //   ],
    //   addresses: [
    //     {
    //       line1: "20171 RANCHO BELLA VIS",
    //       line2: "",
    //       city: "SARATOGA",
    //       state: "CA",
    //       postalCode: "90001",
    //       country: "US",
    //       type: "Mailing",
    //       tyfoneExtension: {
    //         isPrimary: true,
    //         coreAddressId: "876393",
    //       },
    //     },
    //   ],
    //   telephones: [
    //     {
    //       type: "Business",
    //       country: "+1",
    //       number: "408-707-0036",
    //       tyfoneExtension: {
    //         isPrimary: false,
    //         coreTelephoneId: "1",
    //       },
    //     },
    //     {
    //       type: "Business",
    //       country: "+1",
    //       number: "408-707-0035",
    //       tyfoneExtension: {
    //         isPrimary: false,
    //         coreTelephoneId: "2",
    //       },
    //     },
    //     {
    //       type: "Cellular",
    //       country: "+1",
    //       number: "949-463-8211",
    //       tyfoneExtension: {
    //         isPrimary: false,
    //         coreTelephoneId: "1",
    //       },
    //     },
    //     {
    //       type: "Cellular",
    //       country: "+1",
    //       number: "408-707-0036",
    //       tyfoneExtension: {
    //         isPrimary: false,
    //         coreTelephoneId: "2",
    //       },
    //     },
    //     {
    //       type: "Cellular",
    //       country: "+1",
    //       number: "408-483-1930",
    //       tyfoneExtension: {
    //         isPrimary: false,
    //         coreTelephoneId: "3",
    //       },
    //     },
    //     {
    //       type: "Cellular",
    //       country: "+1",
    //       number: "503-773-9050",
    //       tyfoneExtension: {
    //         isPrimary: true,
    //         coreTelephoneId: "4",
    //       },
    //     },
    //     {
    //       type: "Home",
    //       country: "+1",
    //       number: "949-463-8211",
    //       tyfoneExtension: {
    //         isPrimary: false,
    //         coreTelephoneId: "1",
    //       },
    //     },
    //   ],
    //   tyfoneExtension: {
    //     nfiniaId: "5039c326_3ac8_482c_8b70_70bc3afab824",
    //     ownership: "Primary",
    //     eligibility: {
    //       type: "CORPORATE_PARTNER",
    //       employer: "CU Management",
    //     },
    //     employment: [
    //       {
    //         employerName: "Starone",
    //       },
    //     ],
    //     secretIdentifier: "Hawaii",
    //     kycDocuments: [
    //       {
    //         documentType: "DRIVER_LICENSE",
    //         externalVerificationId: "B8606358",
    //       },
    //     ],
    //   },
    //   customerAccountResponse: [
    //     {
    //       accountId: "1",
    //       accountType: "Regular Deposit",
    //       displayName: "POD Savings Account",
    //       productId: "204109",
    //       availaibleBalance: "500.50",
    //       interestRate: "3.200",
    //       membershipId: "124813200",
    //       accountSuffix: "6",
    //     },
    //     {
    //       accountId: "2",
    //       accountType: "Share Draft",
    //       displayName: "Checking Account",
    //       productId: "204065",
    //       availaibleBalance: "27505.54",
    //       interestRate: "0.100",
    //       membershipId: "124813200",
    //       accountSuffix: "2",
    //     },
    //   ],
    //   membershipDate: "11-04-2019",
    // },
  },
  null,
  2
);

export const generateDefaultUserPayload = () => {
  const userPayload = JSON.parse(UserPayload);
  return userPayload;
};

export const defaultUserPayload = generateDefaultUserPayload();
