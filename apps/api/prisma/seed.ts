import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const fixedNow = new Date("2026-06-20T09:00:00.000Z");
const hoursFromFixedNow = (hours: number) => new Date(fixedNow.getTime() + hours * 60 * 60 * 1000);

async function main() {
  const property = await prisma.property.upsert({
    where: { id: "11111111-1111-1111-1111-111111111111" },
    update: {
      name: "Libao Plaza Office",
      address: "Shanghai Pudong, Demo Road 88"
    },
    create: {
      id: "11111111-1111-1111-1111-111111111111",
      name: "Libao Plaza Office",
      address: "Shanghai Pudong, Demo Road 88"
    }
  });

  const singleTenantProperty = await prisma.property.upsert({
    where: { id: "11111111-1111-1111-1111-111111111112" },
    update: {
      name: "Xingchen Innovation Park",
      address: "Shanghai Minhang, Park Road 16"
    },
    create: {
      id: "11111111-1111-1111-1111-111111111112",
      name: "Xingchen Innovation Park",
      address: "Shanghai Minhang, Park Road 16"
    }
  });

  const building = await prisma.building.upsert({
    where: { id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa" },
    update: {
      propertyId: property.id,
      name: "Building 5",
      address: "North Office Tower"
    },
    create: {
      id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
      propertyId: property.id,
      name: "Building 5",
      address: "North Office Tower"
    }
  });

  const building2 = await prisma.building.upsert({
    where: { id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaab" },
    update: {
      propertyId: property.id,
      name: "Building 2",
      address: "South Office Tower"
    },
    create: {
      id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaab",
      propertyId: property.id,
      name: "Building 2",
      address: "South Office Tower"
    }
  });

  const singleTenantBuilding = await prisma.building.upsert({
    where: { id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaac" },
    update: {
      propertyId: singleTenantProperty.id,
      name: "Headquarters Building",
      address: "Single tenant campus"
    },
    create: {
      id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaac",
      propertyId: singleTenantProperty.id,
      name: "Headquarters Building",
      address: "Single tenant campus"
    }
  });

  const floor7 = await prisma.floor.upsert({
    where: { id: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb" },
    update: {
      buildingId: building.id,
      name: "7F",
      sortOrder: 7
    },
    create: {
      id: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
      buildingId: building.id,
      name: "7F",
      sortOrder: 7
    }
  });

  const floor4 = await prisma.floor.upsert({
    where: { id: "cccccccc-cccc-cccc-cccc-cccccccccccc" },
    update: {
      buildingId: building.id,
      name: "4F",
      sortOrder: 4
    },
    create: {
      id: "cccccccc-cccc-cccc-cccc-cccccccccccc",
      buildingId: building.id,
      name: "4F",
      sortOrder: 4
    }
  });

  const floor5 = await prisma.floor.upsert({
    where: { id: "cccccccc-cccc-cccc-cccc-cccccccccccd" },
    update: {
      buildingId: building.id,
      name: "5F",
      sortOrder: 5
    },
    create: {
      id: "cccccccc-cccc-cccc-cccc-cccccccccccd",
      buildingId: building.id,
      name: "5F",
      sortOrder: 5
    }
  });

  const building2Floor8 = await prisma.floor.upsert({
    where: { id: "cccccccc-cccc-cccc-cccc-ccccccccccce" },
    update: {
      buildingId: building2.id,
      name: "8F",
      sortOrder: 8
    },
    create: {
      id: "cccccccc-cccc-cccc-cccc-ccccccccccce",
      buildingId: building2.id,
      name: "8F",
      sortOrder: 8
    }
  });

  const singleTenantFloor1 = await prisma.floor.upsert({
    where: { id: "cccccccc-cccc-cccc-cccc-cccccccccccf" },
    update: {
      buildingId: singleTenantBuilding.id,
      name: "1F",
      sortOrder: 1
    },
    create: {
      id: "cccccccc-cccc-cccc-cccc-cccccccccccf",
      buildingId: singleTenantBuilding.id,
      name: "1F",
      sortOrder: 1
    }
  });

  const singleTenantFloor2 = await prisma.floor.upsert({
    where: { id: "cccccccc-cccc-cccc-cccc-ccccccccccd0" },
    update: {
      buildingId: singleTenantBuilding.id,
      name: "2F",
      sortOrder: 2
    },
    create: {
      id: "cccccccc-cccc-cccc-cccc-ccccccccccd0",
      buildingId: singleTenantBuilding.id,
      name: "2F",
      sortOrder: 2
    }
  });

  const companyA = await prisma.company.upsert({
    where: { id: "22222222-2222-2222-2222-222222222222" },
    update: {
      propertyId: property.id,
      name: "Shanghai Langhao Global Trading Co., Ltd.",
      floor: "7F",
      roomNo: "Building 5 701"
    },
    create: {
      id: "22222222-2222-2222-2222-222222222222",
      propertyId: property.id,
      name: "Shanghai Langhao Global Trading Co., Ltd.",
      floor: "7F",
      roomNo: "Building 5 701"
    }
  });

  const companyB = await prisma.company.upsert({
    where: { id: "33333333-3333-3333-3333-333333333333" },
    update: {
      propertyId: property.id,
      name: "Ribao Shanghai Commercial Management Co., Ltd.",
      floor: "4F",
      roomNo: "Building 5 401"
    },
    create: {
      id: "33333333-3333-3333-3333-333333333333",
      propertyId: property.id,
      name: "Ribao Shanghai Commercial Management Co., Ltd.",
      floor: "4F",
      roomNo: "Building 5 401"
    }
  });

  const companyC = await prisma.company.upsert({
    where: { id: "33333333-3333-3333-3333-333333333334" },
    update: {
      propertyId: property.id,
      name: "Hitachi Elevator Shanghai Branch",
      floor: "4F",
      roomNo: "Building 5 402"
    },
    create: {
      id: "33333333-3333-3333-3333-333333333334",
      propertyId: property.id,
      name: "Hitachi Elevator Shanghai Branch",
      floor: "4F",
      roomNo: "Building 5 402"
    }
  });

  const companyD = await prisma.company.upsert({
    where: { id: "33333333-3333-3333-3333-333333333335" },
    update: {
      propertyId: property.id,
      name: "Guotai Shihua Bank Shanghai Sub-branch",
      floor: "8F",
      roomNo: "Building 2 801"
    },
    create: {
      id: "33333333-3333-3333-3333-333333333335",
      propertyId: property.id,
      name: "Guotai Shihua Bank Shanghai Sub-branch",
      floor: "8F",
      roomNo: "Building 2 801"
    }
  });

  const companyE = await prisma.company.upsert({
    where: { id: "33333333-3333-3333-3333-333333333336" },
    update: {
      propertyId: property.id,
      name: "Mingbo Industrial Co., Ltd.",
      floor: "5F",
      roomNo: "Building 5 501-502"
    },
    create: {
      id: "33333333-3333-3333-3333-333333333336",
      propertyId: property.id,
      name: "Mingbo Industrial Co., Ltd.",
      floor: "5F",
      roomNo: "Building 5 501-502"
    }
  });

  const singleTenantCompany = await prisma.company.upsert({
    where: { id: "33333333-3333-3333-3333-333333333337" },
    update: {
      propertyId: singleTenantProperty.id,
      name: "Xingchen Technology Co., Ltd.",
      floor: "1F-2F",
      roomNo: "Whole Headquarters Building"
    },
    create: {
      id: "33333333-3333-3333-3333-333333333337",
      propertyId: singleTenantProperty.id,
      name: "Xingchen Technology Co., Ltd.",
      floor: "1F-2F",
      roomNo: "Whole Headquarters Building"
    }
  });

  await prisma.spaceUnit.upsert({
    where: { id: "66666666-6666-6666-6666-666666666601" },
    update: { propertyId: property.id, buildingId: building.id, floorId: floor7.id, companyId: companyA.id, name: "701 Office", roomNo: "701" },
    create: { id: "66666666-6666-6666-6666-666666666601", propertyId: property.id, buildingId: building.id, floorId: floor7.id, companyId: companyA.id, name: "701 Office", roomNo: "701" }
  });

  await prisma.spaceUnit.upsert({
    where: { id: "66666666-6666-6666-6666-666666666602" },
    update: { propertyId: property.id, buildingId: building.id, floorId: floor4.id, companyId: companyB.id, name: "401 Office", roomNo: "401" },
    create: { id: "66666666-6666-6666-6666-666666666602", propertyId: property.id, buildingId: building.id, floorId: floor4.id, companyId: companyB.id, name: "401 Office", roomNo: "401" }
  });

  await prisma.spaceUnit.upsert({
    where: { id: "66666666-6666-6666-6666-666666666603" },
    update: { propertyId: property.id, buildingId: building.id, floorId: floor4.id, companyId: companyC.id, name: "402 Office", roomNo: "402" },
    create: { id: "66666666-6666-6666-6666-666666666603", propertyId: property.id, buildingId: building.id, floorId: floor4.id, companyId: companyC.id, name: "402 Office", roomNo: "402" }
  });

  await prisma.spaceUnit.upsert({
    where: { id: "66666666-6666-6666-6666-666666666604" },
    update: { propertyId: property.id, buildingId: building2.id, floorId: building2Floor8.id, companyId: companyD.id, name: "801 Office", roomNo: "801" },
    create: { id: "66666666-6666-6666-6666-666666666604", propertyId: property.id, buildingId: building2.id, floorId: building2Floor8.id, companyId: companyD.id, name: "801 Office", roomNo: "801" }
  });

  await prisma.spaceUnit.upsert({
    where: { id: "66666666-6666-6666-6666-666666666605" },
    update: { propertyId: property.id, buildingId: building.id, floorId: floor5.id, companyId: companyE.id, name: "501 Office", roomNo: "501" },
    create: { id: "66666666-6666-6666-6666-666666666605", propertyId: property.id, buildingId: building.id, floorId: floor5.id, companyId: companyE.id, name: "501 Office", roomNo: "501" }
  });

  await prisma.spaceUnit.upsert({
    where: { id: "66666666-6666-6666-6666-666666666606" },
    update: { propertyId: property.id, buildingId: building.id, floorId: floor5.id, companyId: companyE.id, name: "502 Office", roomNo: "502" },
    create: { id: "66666666-6666-6666-6666-666666666606", propertyId: property.id, buildingId: building.id, floorId: floor5.id, companyId: companyE.id, name: "502 Office", roomNo: "502" }
  });

  await prisma.spaceUnit.upsert({
    where: { id: "66666666-6666-6666-6666-666666666607" },
    update: { propertyId: singleTenantProperty.id, buildingId: singleTenantBuilding.id, floorId: singleTenantFloor1.id, companyId: singleTenantCompany.id, name: "1F Whole Floor", roomNo: "1F" },
    create: { id: "66666666-6666-6666-6666-666666666607", propertyId: singleTenantProperty.id, buildingId: singleTenantBuilding.id, floorId: singleTenantFloor1.id, companyId: singleTenantCompany.id, name: "1F Whole Floor", roomNo: "1F" }
  });

  await prisma.spaceUnit.upsert({
    where: { id: "66666666-6666-6666-6666-666666666608" },
    update: { propertyId: singleTenantProperty.id, buildingId: singleTenantBuilding.id, floorId: singleTenantFloor2.id, companyId: singleTenantCompany.id, name: "2F Whole Floor", roomNo: "2F" },
    create: { id: "66666666-6666-6666-6666-666666666608", propertyId: singleTenantProperty.id, buildingId: singleTenantBuilding.id, floorId: singleTenantFloor2.id, companyId: singleTenantCompany.id, name: "2F Whole Floor", roomNo: "2F" }
  });

  await prisma.visitArea.upsert({
    where: { id: "44444444-4444-4444-4444-444444444444" },
    update: {},
    create: {
      id: "44444444-4444-4444-4444-444444444444",
      propertyId: property.id,
      buildingId: building.id,
      floorId: floor7.id,
      name: "Building 5 7F",
      floor: "7F"
    }
  });

  await prisma.visitArea.upsert({
    where: { id: "55555555-5555-5555-5555-555555555555" },
    update: {
      propertyId: property.id,
      buildingId: building.id,
      floorId: floor4.id,
      name: "Building 5 4F",
      floor: "4F"
    },
    create: {
      id: "55555555-5555-5555-5555-555555555555",
      propertyId: property.id,
      buildingId: building.id,
      floorId: floor4.id,
      name: "Building 5 4F",
      floor: "4F"
    }
  });

  await prisma.visitArea.upsert({
    where: { id: "55555555-5555-5555-5555-555555555556" },
    update: {
      propertyId: property.id,
      buildingId: building.id,
      floorId: floor5.id,
      name: "Building 5 5F",
      floor: "5F"
    },
    create: {
      id: "55555555-5555-5555-5555-555555555556",
      propertyId: property.id,
      buildingId: building.id,
      floorId: floor5.id,
      name: "Building 5 5F",
      floor: "5F"
    }
  });

  await prisma.visitArea.upsert({
    where: { id: "55555555-5555-5555-5555-555555555557" },
    update: {
      propertyId: property.id,
      buildingId: building2.id,
      floorId: building2Floor8.id,
      name: "Building 2 8F",
      floor: "8F"
    },
    create: {
      id: "55555555-5555-5555-5555-555555555557",
      propertyId: property.id,
      buildingId: building2.id,
      floorId: building2Floor8.id,
      name: "Building 2 8F",
      floor: "8F"
    }
  });

  await prisma.visitArea.upsert({
    where: { id: "55555555-5555-5555-5555-555555555558" },
    update: {
      propertyId: singleTenantProperty.id,
      buildingId: singleTenantBuilding.id,
      floorId: singleTenantFloor1.id,
      name: "Headquarters Building 1F",
      floor: "1F"
    },
    create: {
      id: "55555555-5555-5555-5555-555555555558",
      propertyId: singleTenantProperty.id,
      buildingId: singleTenantBuilding.id,
      floorId: singleTenantFloor1.id,
      name: "Headquarters Building 1F",
      floor: "1F"
    }
  });

  const admin = await prisma.user.upsert({
    where: { phone: "18550108288" },
    update: {},
    create: {
      phone: "18550108288",
      nickname: "Property Admin",
      role: "property_admin",
      propertyId: property.id
    }
  });

  const approverA = await prisma.user.upsert({
    where: { phone: "13022182078" },
    update: {},
    create: {
      phone: "13022182078",
      nickname: "Company Approver A",
      role: "company_staff",
      propertyId: property.id,
      companyId: companyA.id
    }
  });

  await prisma.user.upsert({
    where: { phone: "13022182079" },
    update: {},
    create: {
      phone: "13022182079",
      nickname: "Company Staff",
      role: "company_staff",
      propertyId: property.id,
      companyId: companyA.id
    }
  });

  const approverB = await prisma.user.upsert({
    where: { phone: "15610410062" },
    update: {},
    create: {
      phone: "15610410062",
      nickname: "Company Approver B",
      role: "company_staff",
      propertyId: property.id,
      companyId: companyB.id
    }
  });

  const approverC = await prisma.user.upsert({
    where: { phone: "13818038410" },
    update: {
      nickname: "Company Approver C",
      role: "company_staff",
      propertyId: property.id,
      companyId: companyC.id
    },
    create: {
      phone: "13818038410",
      nickname: "Company Approver C",
      role: "company_staff",
      propertyId: property.id,
      companyId: companyC.id
    }
  });

  const approverD = await prisma.user.upsert({
    where: { phone: "13391349771" },
    update: {
      nickname: "Company Approver D",
      role: "company_staff",
      propertyId: property.id,
      companyId: companyD.id
    },
    create: {
      phone: "13391349771",
      nickname: "Company Approver D",
      role: "company_staff",
      propertyId: property.id,
      companyId: companyD.id
    }
  });

  const singleTenantAdmin = await prisma.user.upsert({
    where: { phone: "18600000001" },
    update: {
      nickname: "Single Tenant Property Admin",
      role: "property_admin",
      propertyId: singleTenantProperty.id
    },
    create: {
      phone: "18600000001",
      nickname: "Single Tenant Property Admin",
      role: "property_admin",
      propertyId: singleTenantProperty.id
    }
  });

  const singleTenantApprover = await prisma.user.upsert({
    where: { phone: "18600000002" },
    update: {
      nickname: "Single Tenant Approver",
      role: "company_staff",
      propertyId: singleTenantProperty.id,
      companyId: singleTenantCompany.id
    },
    create: {
      phone: "18600000002",
      nickname: "Single Tenant Approver",
      role: "company_staff",
      propertyId: singleTenantProperty.id,
      companyId: singleTenantCompany.id
    }
  });

  const guard = await prisma.user.upsert({
    where: { phone: "13900000001" },
    update: {},
    create: {
      phone: "13900000001",
      nickname: "Front Desk Guard",
      role: "guard",
      propertyId: property.id
    }
  });

  await prisma.user.upsert({
    where: { phone: "13900000004" },
    update: {},
    create: {
      phone: "13900000004",
      nickname: "Receptionist",
      role: "receptionist",
      propertyId: property.id
    }
  });

  const repairSupervisor = await prisma.user.upsert({
    where: { phone: "13900000002" },
    update: {},
    create: {
      phone: "13900000002",
      nickname: "Repair Supervisor",
      role: "maintenance_supervisor",
      propertyId: property.id
    }
  });

  await prisma.user.upsert({
    where: { phone: "13900000003" },
    update: {},
    create: {
      phone: "13900000003",
      nickname: "Repair Worker",
      role: "maintenance_worker",
      propertyId: property.id
    }
  });

  await prisma.companyApprover.upsert({
    where: { companyId_userId: { companyId: companyA.id, userId: approverA.id } },
    update: {},
    create: { companyId: companyA.id, userId: approverA.id }
  });

  await prisma.companyApprover.upsert({
    where: { companyId_userId: { companyId: companyA.id, userId: admin.id } },
    update: {},
    create: { companyId: companyA.id, userId: admin.id }
  });

  await prisma.companyApprover.upsert({
    where: { companyId_userId: { companyId: companyB.id, userId: approverB.id } },
    update: {},
    create: { companyId: companyB.id, userId: approverB.id }
  });

  await prisma.companyApprover.upsert({
    where: { companyId_userId: { companyId: companyC.id, userId: approverC.id } },
    update: {},
    create: { companyId: companyC.id, userId: approverC.id }
  });

  await prisma.companyApprover.upsert({
    where: { companyId_userId: { companyId: companyD.id, userId: approverD.id } },
    update: {},
    create: { companyId: companyD.id, userId: approverD.id }
  });

  await prisma.companyApprover.upsert({
    where: { companyId_userId: { companyId: singleTenantCompany.id, userId: singleTenantApprover.id } },
    update: {},
    create: { companyId: singleTenantCompany.id, userId: singleTenantApprover.id }
  });

  await prisma.companyApprover.upsert({
    where: { companyId_userId: { companyId: singleTenantCompany.id, userId: singleTenantAdmin.id } },
    update: {},
    create: { companyId: singleTenantCompany.id, userId: singleTenantAdmin.id }
  });

  const lobbyPoint = await prisma.patrolPoint.upsert({
    where: { nfcTagId: "NFC-LOBBY-001" },
    update: {},
    create: {
      propertyId: property.id,
      name: "Lobby",
      nfcTagId: "NFC-LOBBY-001",
      locationText: "Building 5 Lobby"
    }
  });

  const firePoint = await prisma.patrolPoint.upsert({
    where: { nfcTagId: "NFC-FIRE-001" },
    update: {},
    create: {
      propertyId: property.id,
      name: "Fire Corridor",
      nfcTagId: "NFC-FIRE-001",
      locationText: "Building 5 Fire Corridor"
    }
  });

  const route = await prisma.patrolRoute.upsert({
    where: { id: "dddddddd-dddd-dddd-dddd-dddddddddddd" },
    update: {},
    create: {
      id: "dddddddd-dddd-dddd-dddd-dddddddddddd",
      propertyId: property.id,
      name: "Night Security Route",
      mode: "fixed"
    }
  });

  await prisma.patrolRoutePoint.upsert({
    where: { patrolRouteId_patrolPointId: { patrolRouteId: route.id, patrolPointId: lobbyPoint.id } },
    update: { sortOrder: 1 },
    create: { patrolRouteId: route.id, patrolPointId: lobbyPoint.id, sortOrder: 1 }
  });

  await prisma.patrolRoutePoint.upsert({
    where: { patrolRouteId_patrolPointId: { patrolRouteId: route.id, patrolPointId: firePoint.id } },
    update: { sortOrder: 2 },
    create: { patrolRouteId: route.id, patrolPointId: firePoint.id, sortOrder: 2 }
  });

  await prisma.patrolPlan.upsert({
    where: { id: "eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee" },
    update: {},
    create: {
      id: "eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee",
      propertyId: property.id,
      name: "Daily Night Patrol",
      routeMode: "fixed",
      routeId: route.id,
      frequency: "daily",
      startTime: "22:00",
      endTime: "23:00",
      assignedRole: "guard",
      assignedUserId: guard.id
    }
  });

  await prisma.visitorApplication.upsert({
    where: { id: "99999999-9999-9999-9999-999999999901" },
    update: {
      status: "pending",
      approvedById: null,
      approvedAt: null,
      rejectedById: null,
      rejectedAt: null,
      rejectReason: null,
      checkedInAt: null
    },
    create: {
      id: "99999999-9999-9999-9999-999999999901",
      propertyId: property.id,
      applicantUserId: approverA.id,
      visitorName: "Demo Visitor",
      visitorPhone: "13800000001",
      visitorCompanyName: "Demo Trading Co., Ltd.",
      hostName: "Company Approver A",
      hostCompanyId: companyA.id,
      visitAreaId: "44444444-4444-4444-4444-444444444444",
      visitPlaceText: "Building 5 7F",
      visitStartTime: hoursFromFixedNow(1),
      visitEndTime: hoursFromFixedNow(4),
      visitReason: "Business meeting",
      status: "pending"
    }
  });

  const approvedApplication = await prisma.visitorApplication.upsert({
    where: { id: "99999999-9999-9999-9999-999999999904" },
    update: {
      propertyId: property.id,
      applicantUserId: approverC.id,
      visitorName: "Liu Tong",
      visitorPhone: "13818038410",
      visitorCompanyName: "Elevator Supplier",
      hostName: "Company Approver C",
      hostCompanyId: companyC.id,
      visitAreaId: "55555555-5555-5555-5555-555555555555",
      visitPlaceText: "Building 5 4F Room 402",
      visitStartTime: hoursFromFixedNow(2),
      visitEndTime: hoursFromFixedNow(5),
      visitReason: "Equipment discussion",
      status: "approved",
      approvedById: approverC.id,
      approvedAt: hoursFromFixedNow(-1),
      rejectedById: null,
      rejectedAt: null,
      rejectReason: null,
      checkedInAt: null
    },
    create: {
      id: "99999999-9999-9999-9999-999999999904",
      propertyId: property.id,
      applicantUserId: approverC.id,
      visitorName: "Liu Tong",
      visitorPhone: "13818038410",
      visitorCompanyName: "Elevator Supplier",
      hostName: "Company Approver C",
      hostCompanyId: companyC.id,
      visitAreaId: "55555555-5555-5555-5555-555555555555",
      visitPlaceText: "Building 5 4F Room 402",
      visitStartTime: hoursFromFixedNow(2),
      visitEndTime: hoursFromFixedNow(5),
      visitReason: "Equipment discussion",
      status: "approved",
      approvedById: approverC.id,
      approvedAt: hoursFromFixedNow(-1)
    }
  });

  const checkedInApplication = await prisma.visitorApplication.upsert({
    where: { id: "99999999-9999-9999-9999-999999999905" },
    update: {
      propertyId: property.id,
      applicantUserId: approverD.id,
      visitorName: "San Deli",
      visitorPhone: "13391349771",
      visitorCompanyName: "Financial Audit Team",
      hostName: "Company Approver D",
      hostCompanyId: companyD.id,
      visitAreaId: "55555555-5555-5555-5555-555555555557",
      visitPlaceText: "Building 2 8F Room 801",
      visitStartTime: hoursFromFixedNow(-4),
      visitEndTime: hoursFromFixedNow(2),
      visitReason: "Contract review",
      status: "checked_in",
      approvedById: approverD.id,
      approvedAt: hoursFromFixedNow(-6),
      rejectedById: null,
      rejectedAt: null,
      rejectReason: null,
      checkedInAt: hoursFromFixedNow(-3)
    },
    create: {
      id: "99999999-9999-9999-9999-999999999905",
      propertyId: property.id,
      applicantUserId: approverD.id,
      visitorName: "San Deli",
      visitorPhone: "13391349771",
      visitorCompanyName: "Financial Audit Team",
      hostName: "Company Approver D",
      hostCompanyId: companyD.id,
      visitAreaId: "55555555-5555-5555-5555-555555555557",
      visitPlaceText: "Building 2 8F Room 801",
      visitStartTime: hoursFromFixedNow(-4),
      visitEndTime: hoursFromFixedNow(2),
      visitReason: "Contract review",
      status: "checked_in",
      approvedById: approverD.id,
      approvedAt: hoursFromFixedNow(-6),
      checkedInAt: hoursFromFixedNow(-3)
    }
  });

  await prisma.visitorApplication.upsert({
    where: { id: "99999999-9999-9999-9999-999999999906" },
    update: {
      propertyId: property.id,
      applicantUserId: approverB.id,
      visitorName: "Qiu Jianhua",
      visitorPhone: "15921630078",
      visitorCompanyName: "Temporary Contractor",
      hostName: "Company Approver B",
      hostCompanyId: companyB.id,
      visitAreaId: "55555555-5555-5555-5555-555555555555",
      visitPlaceText: "Building 5 4F Room 401",
      visitStartTime: hoursFromFixedNow(-2),
      visitEndTime: hoursFromFixedNow(1),
      visitReason: "No appointment",
      status: "rejected",
      approvedById: null,
      approvedAt: null,
      rejectedById: approverB.id,
      rejectedAt: hoursFromFixedNow(-1),
      rejectReason: "Host appointment not confirmed",
      checkedInAt: null
    },
    create: {
      id: "99999999-9999-9999-9999-999999999906",
      propertyId: property.id,
      applicantUserId: approverB.id,
      visitorName: "Qiu Jianhua",
      visitorPhone: "15921630078",
      visitorCompanyName: "Temporary Contractor",
      hostName: "Company Approver B",
      hostCompanyId: companyB.id,
      visitAreaId: "55555555-5555-5555-5555-555555555555",
      visitPlaceText: "Building 5 4F Room 401",
      visitStartTime: hoursFromFixedNow(-2),
      visitEndTime: hoursFromFixedNow(1),
      visitReason: "No appointment",
      status: "rejected",
      rejectedById: approverB.id,
      rejectedAt: hoursFromFixedNow(-1),
      rejectReason: "Host appointment not confirmed"
    }
  });

  await prisma.visitorApplication.upsert({
    where: { id: "99999999-9999-9999-9999-999999999907" },
    update: {
      propertyId: singleTenantProperty.id,
      applicantUserId: singleTenantApprover.id,
      visitorName: "Chen Yu",
      visitorPhone: "13600000001",
      visitorCompanyName: "Design Partner",
      hostName: "Single Tenant Approver",
      hostCompanyId: singleTenantCompany.id,
      visitAreaId: "55555555-5555-5555-5555-555555555558",
      visitPlaceText: "Headquarters Building 1F",
      visitStartTime: hoursFromFixedNow(3),
      visitEndTime: hoursFromFixedNow(6),
      visitReason: "Park design review",
      status: "pending",
      approvedById: null,
      approvedAt: null,
      rejectedById: null,
      rejectedAt: null,
      rejectReason: null,
      checkedInAt: null
    },
    create: {
      id: "99999999-9999-9999-9999-999999999907",
      propertyId: singleTenantProperty.id,
      applicantUserId: singleTenantApprover.id,
      visitorName: "Chen Yu",
      visitorPhone: "13600000001",
      visitorCompanyName: "Design Partner",
      hostName: "Single Tenant Approver",
      hostCompanyId: singleTenantCompany.id,
      visitAreaId: "55555555-5555-5555-5555-555555555558",
      visitPlaceText: "Headquarters Building 1F",
      visitStartTime: hoursFromFixedNow(3),
      visitEndTime: hoursFromFixedNow(6),
      visitReason: "Park design review",
      status: "pending"
    }
  });

  const activePass = await prisma.visitorPass.upsert({
    where: { id: "88888888-8888-8888-8888-888888888804" },
    update: {
      applicationId: approvedApplication.id,
      token: "VISITOR-DEMO-ACTIVE-904",
      validFrom: hoursFromFixedNow(-1),
      validUntil: hoursFromFixedNow(5),
      usedAt: null,
      usedById: null,
      status: "active"
    },
    create: {
      id: "88888888-8888-8888-8888-888888888804",
      applicationId: approvedApplication.id,
      token: "VISITOR-DEMO-ACTIVE-904",
      validFrom: hoursFromFixedNow(-1),
      validUntil: hoursFromFixedNow(5),
      status: "active"
    }
  });

  const usedPass = await prisma.visitorPass.upsert({
    where: { id: "88888888-8888-8888-8888-888888888805" },
    update: {
      applicationId: checkedInApplication.id,
      token: "VISITOR-DEMO-USED-905",
      validFrom: hoursFromFixedNow(-6),
      validUntil: hoursFromFixedNow(2),
      usedAt: hoursFromFixedNow(-3),
      usedById: guard.id,
      status: "used"
    },
    create: {
      id: "88888888-8888-8888-8888-888888888805",
      applicationId: checkedInApplication.id,
      token: "VISITOR-DEMO-USED-905",
      validFrom: hoursFromFixedNow(-6),
      validUntil: hoursFromFixedNow(2),
      usedAt: hoursFromFixedNow(-3),
      usedById: guard.id,
      status: "used"
    }
  });

  await prisma.visitorCheckin.upsert({
    where: { id: "77777777-7777-7777-7777-777777777905" },
    update: {
      applicationId: checkedInApplication.id,
      passId: usedPass.id,
      checkedById: guard.id,
      checkedAt: hoursFromFixedNow(-3),
      location: "Building 2 Lobby",
      remark: "Seed check-in record"
    },
    create: {
      id: "77777777-7777-7777-7777-777777777905",
      applicationId: checkedInApplication.id,
      passId: usedPass.id,
      checkedById: guard.id,
      checkedAt: hoursFromFixedNow(-3),
      location: "Building 2 Lobby",
      remark: "Seed check-in record"
    }
  });

  await prisma.approvalLog.upsert({
    where: { id: "77777777-7777-7777-7777-777777777904" },
    update: {
      applicationId: approvedApplication.id,
      operatorId: approverC.id,
      action: "approve",
      beforeStatus: "pending",
      afterStatus: "approved",
      remark: "Seed approved application"
    },
    create: {
      id: "77777777-7777-7777-7777-777777777904",
      applicationId: approvedApplication.id,
      operatorId: approverC.id,
      action: "approve",
      beforeStatus: "pending",
      afterStatus: "approved",
      remark: "Seed approved application"
    }
  });

  void activePass;

  await prisma.repairOrder.upsert({
    where: { id: "99999999-9999-9999-9999-999999999902" },
    update: {
      status: "dispatching",
      supervisorId: repairSupervisor.id,
      assignedToId: null,
      assignedAt: null,
      acceptedAt: null,
      startedAt: null,
      completedAt: null,
      confirmedAt: null
    },
    create: {
      id: "99999999-9999-9999-9999-999999999902",
      propertyId: property.id,
      companyId: companyB.id,
      requesterId: approverB.id,
      title: "Building 5 4F corridor light broken",
      description: "Corridor light is not working, please replace it soon.",
      category: "Lighting",
      priority: "normal",
      status: "dispatching",
      visitAreaId: "55555555-5555-5555-5555-555555555555",
      locationText: "Building 5 4F corridor",
      supervisorId: repairSupervisor.id,
      extraData: { demo: true }
    }
  });

  await prisma.patrolTask.upsert({
    where: { id: "99999999-9999-9999-9999-999999999903" },
    update: {
      status: "pending",
      assignedToId: guard.id,
      requiredPointIds: [lobbyPoint.id, firePoint.id],
      startedAt: null,
      completedAt: null
    },
    create: {
      id: "99999999-9999-9999-9999-999999999903",
      propertyId: property.id,
      planId: "eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee",
      routeId: route.id,
      assignedToId: guard.id,
      taskDate: new Date(),
      startAt: new Date(Date.now() + 60 * 60 * 1000),
      deadlineAt: new Date(Date.now() + 2 * 60 * 60 * 1000),
      status: "pending",
      requiredPointIds: [lobbyPoint.id, firePoint.id]
    }
  });

  await prisma.notification.deleteMany({ where: { bizType: "system", bizId: "seed" } });
  await prisma.notification.createMany({
    data: [
      {
        propertyId: property.id,
        userId: repairSupervisor.id,
        title: "Repair module ready",
        content: "Repair supervisor can dispatch repair orders.",
        bizType: "system",
        bizId: "seed"
      },
      {
        propertyId: property.id,
        userId: guard.id,
        title: "Patrol module ready",
        content: "Guard can receive patrol tasks and scan NFC tags.",
        bizType: "system",
        bizId: "seed"
      }
    ]
  });

  console.log("Seed completed");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
