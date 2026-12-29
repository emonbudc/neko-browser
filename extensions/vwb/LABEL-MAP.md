# VWB exact mapping v1.4.0 (owner saved page VWB.zip, 2026-12-25)

Label দিয়ে খোঁজা বাদ — য়/ড় Unicode variant-এ exact label match ভাঙত
(জাতীয়≠জাতীয়, স্থায়ী≠স্থায়ী, বাড়িতে≠বাড়িতে, দেয়াল≠দেয়াল)।
এখন শুধু id/name/value, saved form HTML থেকে যাচাই করা।

| ঘর | id/name | value |
|---|---|---|
| NID | tbIdentificationNumber | ১৭ ডিজিট |
| জন্মতারিখ | tbDob | YYYY-MM-DD |
| নাম ইংরেজী/বাংলা | tbApplicantNameEng / tbApplicantNameBan | |
| পিতা/মাতা | tbFatherName / tbMotherName | |
| স্বামী radio + নাম | guardianType=1, tbParentsName | |
| ধর্ম | ddReligion | 1=ইসলাম |
| মোবাইল | tbMobileNumber | |
| বর্তমান বিভাগ/জেলা/উপজেলা/ইউনিয়ন | hidden preset | 50/10/1095/109510 |
| ওয়ার্ড/গ্রাম/পোস্ট/ঠিকানা | ddWardPresent, tbVillagePresent, tbPresentPostalCode, tbPresentAddress | |
| একই ঠিকানা | sameAsPresent (copyPresentAddress) | |
| স্থায়ী ঠিকানা | ddDivision/ddDistrict/ddUpazila/ddUnion/ddWard, tbVillage, tbPermanentPostalCode, tbPermanentAddress | 50/10/1095/109510 |
| বয়স | age (readonly) | কখনো ফিল নয় |
| সরকারি সুবিধা | isAnyGovsubsidy | 0=না |
| বৈবাহিক | ddMaritalStatus | 1=বিবাহিত |
| স্থায়ী আয় | permanentIncome | 1=হ্যাঁ |
| পরিবার সদস্য | ddFamilymember | 4 |
| পেশা | ddFamilyOccuption | 3=দিনমজুর |
| শৌচাগার/গ্রামে বিদ্যুৎ/বাড়িতে বিদ্যুৎ/পাখা/টিউবওয়েল | hasToilet/hasElectricityInVill/hasElectricity/hasFan/hasTubewell | 1=আছে |
| দেয়াল | ddHomeWallType | 5=টিন |
| জমি | ddLandSize | 1=৫ শতকের নিচে |
| কিশোরী/অবিবাহিত/প্রতিবন্ধী/এসিড/প্রবাসী | childGoToSchool/hasUnmarriedGirl/hasAbnormalChild/hasAcidSurvivor/isMigrantWoman | 0=নাই/না |
| পেমেন্টের ধরন | ddApplicantPaymentType | 2=মোবাইল ব্যাংকিং |
| প্রদানকারী | ddApplicantMbp | 1=বিকাশ, 2=রকেট, 30=নগদ |
| হিসাবের নাম/নং | applicantAccountName (readonly auto) / accountNo | |
| অঙ্গীকার/সম্মতি | guarantee / agreement | tick |
| যাচাই বাটন | btnGetNid (getNidInfo) | |
