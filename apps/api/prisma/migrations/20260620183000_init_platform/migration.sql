-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('super_admin', 'property_admin', 'company_staff', 'receptionist', 'guard', 'maintenance_supervisor', 'maintenance_worker');

-- CreateEnum
CREATE TYPE "EntityStatus" AS ENUM ('active', 'disabled');

-- CreateEnum
CREATE TYPE "VisitorApplicationStatus" AS ENUM ('pending', 'approved', 'rejected', 'cancelled', 'expired', 'checked_in');

-- CreateEnum
CREATE TYPE "VisitorPassStatus" AS ENUM ('active', 'used', 'expired', 'revoked');

-- CreateEnum
CREATE TYPE "ApprovalAction" AS ENUM ('approve', 'reject', 'cancel', 'expire');

-- CreateEnum
CREATE TYPE "RepairOrderStatus" AS ENUM ('submitted', 'dispatching', 'assigned', 'accepted', 'in_progress', 'completed', 'confirmed', 'cancelled', 'rejected');

-- CreateEnum
CREATE TYPE "RepairPriority" AS ENUM ('low', 'normal', 'urgent');

-- CreateEnum
CREATE TYPE "RepairAssignmentAction" AS ENUM ('assign', 'reassign', 'accept', 'start', 'complete', 'confirm', 'reject', 'cancel');

-- CreateEnum
CREATE TYPE "PatrolRouteMode" AS ENUM ('fixed', 'random');

-- CreateEnum
CREATE TYPE "PatrolPlanFrequency" AS ENUM ('once', 'daily', 'weekly', 'monthly');

-- CreateEnum
CREATE TYPE "PatrolTaskStatus" AS ENUM ('pending', 'in_progress', 'completed', 'missed', 'timeout', 'cancelled');

-- CreateEnum
CREATE TYPE "PatrolRecordResult" AS ENUM ('normal', 'abnormal', 'skipped');

-- CreateTable
CREATE TABLE "properties" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT,
    "status" "EntityStatus" NOT NULL DEFAULT 'active',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "properties_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "buildings" (
    "id" TEXT NOT NULL,
    "property_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT,
    "status" "EntityStatus" NOT NULL DEFAULT 'active',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "buildings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "floors" (
    "id" TEXT NOT NULL,
    "building_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "status" "EntityStatus" NOT NULL DEFAULT 'active',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "floors_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "space_units" (
    "id" TEXT NOT NULL,
    "property_id" TEXT NOT NULL,
    "building_id" TEXT,
    "floor_id" TEXT,
    "company_id" TEXT,
    "name" TEXT NOT NULL,
    "room_no" TEXT,
    "status" "EntityStatus" NOT NULL DEFAULT 'active',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "space_units_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "companies" (
    "id" TEXT NOT NULL,
    "property_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "floor" TEXT,
    "room_no" TEXT,
    "status" "EntityStatus" NOT NULL DEFAULT 'active',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "companies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "visit_areas" (
    "id" TEXT NOT NULL,
    "property_id" TEXT NOT NULL,
    "building_id" TEXT,
    "floor_id" TEXT,
    "name" TEXT NOT NULL,
    "floor" TEXT,
    "description" TEXT,
    "status" "EntityStatus" NOT NULL DEFAULT 'active',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "visit_areas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "openid" TEXT,
    "phone" TEXT NOT NULL,
    "nickname" TEXT,
    "avatar_url" TEXT,
    "role" "UserRole" NOT NULL DEFAULT 'company_staff',
    "property_id" TEXT,
    "company_id" TEXT,
    "status" "EntityStatus" NOT NULL DEFAULT 'active',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "company_approvers" (
    "id" TEXT NOT NULL,
    "company_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "status" "EntityStatus" NOT NULL DEFAULT 'active',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "company_approvers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "visitor_applications" (
    "id" TEXT NOT NULL,
    "property_id" TEXT NOT NULL,
    "applicant_user_id" TEXT NOT NULL,
    "visitor_name" TEXT NOT NULL,
    "visitor_phone" TEXT NOT NULL,
    "visitor_company_name" TEXT,
    "host_name" TEXT NOT NULL,
    "host_phone" TEXT,
    "host_company_id" TEXT NOT NULL,
    "visit_area_id" TEXT,
    "visit_place_text" TEXT NOT NULL,
    "visit_start_time" TIMESTAMP(3) NOT NULL,
    "visit_end_time" TIMESTAMP(3) NOT NULL,
    "visit_reason" TEXT,
    "status" "VisitorApplicationStatus" NOT NULL DEFAULT 'pending',
    "approved_by_id" TEXT,
    "approved_at" TIMESTAMP(3),
    "rejected_by_id" TEXT,
    "rejected_at" TIMESTAMP(3),
    "reject_reason" TEXT,
    "checked_in_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "visitor_applications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "visitor_passes" (
    "id" TEXT NOT NULL,
    "application_id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "qr_code_data_url" TEXT,
    "valid_from" TIMESTAMP(3) NOT NULL,
    "valid_until" TIMESTAMP(3) NOT NULL,
    "used_at" TIMESTAMP(3),
    "used_by_id" TEXT,
    "status" "VisitorPassStatus" NOT NULL DEFAULT 'active',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "visitor_passes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "visitor_checkins" (
    "id" TEXT NOT NULL,
    "application_id" TEXT NOT NULL,
    "pass_id" TEXT NOT NULL,
    "checked_by_id" TEXT NOT NULL,
    "checked_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "location" TEXT,
    "remark" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "visitor_checkins_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "approval_logs" (
    "id" TEXT NOT NULL,
    "application_id" TEXT NOT NULL,
    "operator_id" TEXT NOT NULL,
    "action" "ApprovalAction" NOT NULL,
    "before_status" TEXT NOT NULL,
    "after_status" TEXT NOT NULL,
    "remark" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "approval_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "repair_orders" (
    "id" TEXT NOT NULL,
    "property_id" TEXT NOT NULL,
    "company_id" TEXT,
    "requester_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT,
    "priority" "RepairPriority" NOT NULL DEFAULT 'normal',
    "status" "RepairOrderStatus" NOT NULL DEFAULT 'submitted',
    "visit_area_id" TEXT,
    "location_text" TEXT NOT NULL,
    "supervisor_id" TEXT,
    "assigned_to_id" TEXT,
    "submitted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "assigned_at" TIMESTAMP(3),
    "accepted_at" TIMESTAMP(3),
    "started_at" TIMESTAMP(3),
    "completed_at" TIMESTAMP(3),
    "confirmed_at" TIMESTAMP(3),
    "extra_data" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "repair_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "repair_order_assignments" (
    "id" TEXT NOT NULL,
    "repair_order_id" TEXT NOT NULL,
    "assigned_by_id" TEXT NOT NULL,
    "assigned_to_id" TEXT NOT NULL,
    "action" "RepairAssignmentAction" NOT NULL DEFAULT 'assign',
    "remark" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "repair_order_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "repair_order_logs" (
    "id" TEXT NOT NULL,
    "repair_order_id" TEXT NOT NULL,
    "operator_id" TEXT NOT NULL,
    "before_status" TEXT,
    "after_status" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "remark" TEXT,
    "extra_data" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "repair_order_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "patrol_points" (
    "id" TEXT NOT NULL,
    "property_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nfc_tag_id" TEXT NOT NULL,
    "location_text" TEXT NOT NULL,
    "status" "EntityStatus" NOT NULL DEFAULT 'active',
    "extra_data" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "patrol_points_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "patrol_routes" (
    "id" TEXT NOT NULL,
    "property_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "mode" "PatrolRouteMode" NOT NULL DEFAULT 'fixed',
    "status" "EntityStatus" NOT NULL DEFAULT 'active',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "patrol_routes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "patrol_route_points" (
    "id" TEXT NOT NULL,
    "patrol_route_id" TEXT NOT NULL,
    "patrol_point_id" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "required" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "patrol_route_points_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "patrol_plans" (
    "id" TEXT NOT NULL,
    "property_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "route_mode" "PatrolRouteMode" NOT NULL DEFAULT 'fixed',
    "route_id" TEXT,
    "frequency" "PatrolPlanFrequency" NOT NULL DEFAULT 'daily',
    "start_time" TEXT NOT NULL,
    "end_time" TEXT NOT NULL,
    "assigned_role" "UserRole",
    "assigned_user_id" TEXT,
    "random_point_count" INTEGER,
    "status" "EntityStatus" NOT NULL DEFAULT 'active',
    "extra_data" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "patrol_plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "patrol_tasks" (
    "id" TEXT NOT NULL,
    "property_id" TEXT NOT NULL,
    "plan_id" TEXT,
    "route_id" TEXT,
    "assigned_to_id" TEXT NOT NULL,
    "task_date" TIMESTAMP(3) NOT NULL,
    "start_at" TIMESTAMP(3) NOT NULL,
    "deadline_at" TIMESTAMP(3) NOT NULL,
    "started_at" TIMESTAMP(3),
    "completed_at" TIMESTAMP(3),
    "status" "PatrolTaskStatus" NOT NULL DEFAULT 'pending',
    "required_point_ids" JSONB NOT NULL DEFAULT '[]',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "patrol_tasks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "patrol_records" (
    "id" TEXT NOT NULL,
    "task_id" TEXT NOT NULL,
    "point_id" TEXT NOT NULL,
    "scanned_by_id" TEXT NOT NULL,
    "scanned_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "result" "PatrolRecordResult" NOT NULL DEFAULT 'normal',
    "remark" TEXT,
    "check_result" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "patrol_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "patrol_exceptions" (
    "id" TEXT NOT NULL,
    "task_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "remark" TEXT,
    "extra_data" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "patrol_exceptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" TEXT NOT NULL,
    "property_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "channel" TEXT NOT NULL DEFAULT 'in_app',
    "biz_type" TEXT NOT NULL,
    "biz_id" TEXT NOT NULL,
    "read_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "buildings_property_id_idx" ON "buildings"("property_id");

-- CreateIndex
CREATE INDEX "floors_building_id_idx" ON "floors"("building_id");

-- CreateIndex
CREATE INDEX "space_units_property_id_idx" ON "space_units"("property_id");

-- CreateIndex
CREATE INDEX "space_units_company_id_idx" ON "space_units"("company_id");

-- CreateIndex
CREATE INDEX "companies_property_id_idx" ON "companies"("property_id");

-- CreateIndex
CREATE INDEX "visit_areas_property_id_idx" ON "visit_areas"("property_id");

-- CreateIndex
CREATE INDEX "visit_areas_building_id_idx" ON "visit_areas"("building_id");

-- CreateIndex
CREATE UNIQUE INDEX "users_openid_key" ON "users"("openid");

-- CreateIndex
CREATE UNIQUE INDEX "users_phone_key" ON "users"("phone");

-- CreateIndex
CREATE INDEX "users_property_id_idx" ON "users"("property_id");

-- CreateIndex
CREATE INDEX "users_company_id_idx" ON "users"("company_id");

-- CreateIndex
CREATE INDEX "company_approvers_user_id_idx" ON "company_approvers"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "company_approvers_company_id_user_id_key" ON "company_approvers"("company_id", "user_id");

-- CreateIndex
CREATE INDEX "visitor_applications_property_id_status_idx" ON "visitor_applications"("property_id", "status");

-- CreateIndex
CREATE INDEX "visitor_applications_host_company_id_status_idx" ON "visitor_applications"("host_company_id", "status");

-- CreateIndex
CREATE INDEX "visitor_applications_applicant_user_id_idx" ON "visitor_applications"("applicant_user_id");

-- CreateIndex
CREATE UNIQUE INDEX "visitor_passes_token_key" ON "visitor_passes"("token");

-- CreateIndex
CREATE INDEX "visitor_passes_application_id_idx" ON "visitor_passes"("application_id");

-- CreateIndex
CREATE INDEX "visitor_passes_status_idx" ON "visitor_passes"("status");

-- CreateIndex
CREATE INDEX "visitor_checkins_application_id_idx" ON "visitor_checkins"("application_id");

-- CreateIndex
CREATE INDEX "visitor_checkins_checked_by_id_idx" ON "visitor_checkins"("checked_by_id");

-- CreateIndex
CREATE INDEX "approval_logs_application_id_idx" ON "approval_logs"("application_id");

-- CreateIndex
CREATE INDEX "approval_logs_operator_id_idx" ON "approval_logs"("operator_id");

-- CreateIndex
CREATE INDEX "repair_orders_property_id_status_idx" ON "repair_orders"("property_id", "status");

-- CreateIndex
CREATE INDEX "repair_orders_assigned_to_id_status_idx" ON "repair_orders"("assigned_to_id", "status");

-- CreateIndex
CREATE INDEX "repair_orders_supervisor_id_status_idx" ON "repair_orders"("supervisor_id", "status");

-- CreateIndex
CREATE INDEX "repair_orders_requester_id_idx" ON "repair_orders"("requester_id");

-- CreateIndex
CREATE INDEX "repair_order_assignments_repair_order_id_idx" ON "repair_order_assignments"("repair_order_id");

-- CreateIndex
CREATE INDEX "repair_order_assignments_assigned_to_id_idx" ON "repair_order_assignments"("assigned_to_id");

-- CreateIndex
CREATE INDEX "repair_order_logs_repair_order_id_idx" ON "repair_order_logs"("repair_order_id");

-- CreateIndex
CREATE INDEX "repair_order_logs_operator_id_idx" ON "repair_order_logs"("operator_id");

-- CreateIndex
CREATE UNIQUE INDEX "patrol_points_nfc_tag_id_key" ON "patrol_points"("nfc_tag_id");

-- CreateIndex
CREATE INDEX "patrol_points_property_id_idx" ON "patrol_points"("property_id");

-- CreateIndex
CREATE INDEX "patrol_routes_property_id_idx" ON "patrol_routes"("property_id");

-- CreateIndex
CREATE INDEX "patrol_route_points_patrol_point_id_idx" ON "patrol_route_points"("patrol_point_id");

-- CreateIndex
CREATE UNIQUE INDEX "patrol_route_points_patrol_route_id_patrol_point_id_key" ON "patrol_route_points"("patrol_route_id", "patrol_point_id");

-- CreateIndex
CREATE INDEX "patrol_plans_property_id_status_idx" ON "patrol_plans"("property_id", "status");

-- CreateIndex
CREATE INDEX "patrol_plans_assigned_user_id_idx" ON "patrol_plans"("assigned_user_id");

-- CreateIndex
CREATE INDEX "patrol_tasks_property_id_status_idx" ON "patrol_tasks"("property_id", "status");

-- CreateIndex
CREATE INDEX "patrol_tasks_assigned_to_id_status_idx" ON "patrol_tasks"("assigned_to_id", "status");

-- CreateIndex
CREATE INDEX "patrol_records_scanned_by_id_idx" ON "patrol_records"("scanned_by_id");

-- CreateIndex
CREATE UNIQUE INDEX "patrol_records_task_id_point_id_key" ON "patrol_records"("task_id", "point_id");

-- CreateIndex
CREATE INDEX "patrol_exceptions_task_id_idx" ON "patrol_exceptions"("task_id");

-- CreateIndex
CREATE INDEX "notifications_property_id_user_id_idx" ON "notifications"("property_id", "user_id");

-- CreateIndex
CREATE INDEX "notifications_biz_type_biz_id_idx" ON "notifications"("biz_type", "biz_id");

-- AddForeignKey
ALTER TABLE "buildings" ADD CONSTRAINT "buildings_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "floors" ADD CONSTRAINT "floors_building_id_fkey" FOREIGN KEY ("building_id") REFERENCES "buildings"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "space_units" ADD CONSTRAINT "space_units_building_id_fkey" FOREIGN KEY ("building_id") REFERENCES "buildings"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "space_units" ADD CONSTRAINT "space_units_floor_id_fkey" FOREIGN KEY ("floor_id") REFERENCES "floors"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "space_units" ADD CONSTRAINT "space_units_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "space_units" ADD CONSTRAINT "space_units_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "companies" ADD CONSTRAINT "companies_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "visit_areas" ADD CONSTRAINT "visit_areas_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "visit_areas" ADD CONSTRAINT "visit_areas_building_id_fkey" FOREIGN KEY ("building_id") REFERENCES "buildings"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "visit_areas" ADD CONSTRAINT "visit_areas_floor_id_fkey" FOREIGN KEY ("floor_id") REFERENCES "floors"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company_approvers" ADD CONSTRAINT "company_approvers_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company_approvers" ADD CONSTRAINT "company_approvers_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "visitor_applications" ADD CONSTRAINT "visitor_applications_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "visitor_applications" ADD CONSTRAINT "visitor_applications_applicant_user_id_fkey" FOREIGN KEY ("applicant_user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "visitor_applications" ADD CONSTRAINT "visitor_applications_host_company_id_fkey" FOREIGN KEY ("host_company_id") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "visitor_applications" ADD CONSTRAINT "visitor_applications_visit_area_id_fkey" FOREIGN KEY ("visit_area_id") REFERENCES "visit_areas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "visitor_applications" ADD CONSTRAINT "visitor_applications_approved_by_id_fkey" FOREIGN KEY ("approved_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "visitor_applications" ADD CONSTRAINT "visitor_applications_rejected_by_id_fkey" FOREIGN KEY ("rejected_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "visitor_passes" ADD CONSTRAINT "visitor_passes_application_id_fkey" FOREIGN KEY ("application_id") REFERENCES "visitor_applications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "visitor_passes" ADD CONSTRAINT "visitor_passes_used_by_id_fkey" FOREIGN KEY ("used_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "visitor_checkins" ADD CONSTRAINT "visitor_checkins_application_id_fkey" FOREIGN KEY ("application_id") REFERENCES "visitor_applications"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "visitor_checkins" ADD CONSTRAINT "visitor_checkins_pass_id_fkey" FOREIGN KEY ("pass_id") REFERENCES "visitor_passes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "visitor_checkins" ADD CONSTRAINT "visitor_checkins_checked_by_id_fkey" FOREIGN KEY ("checked_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "approval_logs" ADD CONSTRAINT "approval_logs_application_id_fkey" FOREIGN KEY ("application_id") REFERENCES "visitor_applications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "approval_logs" ADD CONSTRAINT "approval_logs_operator_id_fkey" FOREIGN KEY ("operator_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "repair_orders" ADD CONSTRAINT "repair_orders_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "repair_orders" ADD CONSTRAINT "repair_orders_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "repair_orders" ADD CONSTRAINT "repair_orders_requester_id_fkey" FOREIGN KEY ("requester_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "repair_orders" ADD CONSTRAINT "repair_orders_visit_area_id_fkey" FOREIGN KEY ("visit_area_id") REFERENCES "visit_areas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "repair_orders" ADD CONSTRAINT "repair_orders_supervisor_id_fkey" FOREIGN KEY ("supervisor_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "repair_orders" ADD CONSTRAINT "repair_orders_assigned_to_id_fkey" FOREIGN KEY ("assigned_to_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "repair_order_assignments" ADD CONSTRAINT "repair_order_assignments_repair_order_id_fkey" FOREIGN KEY ("repair_order_id") REFERENCES "repair_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "repair_order_assignments" ADD CONSTRAINT "repair_order_assignments_assigned_by_id_fkey" FOREIGN KEY ("assigned_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "repair_order_assignments" ADD CONSTRAINT "repair_order_assignments_assigned_to_id_fkey" FOREIGN KEY ("assigned_to_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "repair_order_logs" ADD CONSTRAINT "repair_order_logs_repair_order_id_fkey" FOREIGN KEY ("repair_order_id") REFERENCES "repair_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "repair_order_logs" ADD CONSTRAINT "repair_order_logs_operator_id_fkey" FOREIGN KEY ("operator_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patrol_points" ADD CONSTRAINT "patrol_points_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patrol_routes" ADD CONSTRAINT "patrol_routes_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patrol_route_points" ADD CONSTRAINT "patrol_route_points_patrol_route_id_fkey" FOREIGN KEY ("patrol_route_id") REFERENCES "patrol_routes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patrol_route_points" ADD CONSTRAINT "patrol_route_points_patrol_point_id_fkey" FOREIGN KEY ("patrol_point_id") REFERENCES "patrol_points"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patrol_plans" ADD CONSTRAINT "patrol_plans_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patrol_plans" ADD CONSTRAINT "patrol_plans_route_id_fkey" FOREIGN KEY ("route_id") REFERENCES "patrol_routes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patrol_plans" ADD CONSTRAINT "patrol_plans_assigned_user_id_fkey" FOREIGN KEY ("assigned_user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patrol_tasks" ADD CONSTRAINT "patrol_tasks_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "patrol_plans"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patrol_tasks" ADD CONSTRAINT "patrol_tasks_route_id_fkey" FOREIGN KEY ("route_id") REFERENCES "patrol_routes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patrol_tasks" ADD CONSTRAINT "patrol_tasks_assigned_to_id_fkey" FOREIGN KEY ("assigned_to_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patrol_records" ADD CONSTRAINT "patrol_records_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "patrol_tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patrol_records" ADD CONSTRAINT "patrol_records_point_id_fkey" FOREIGN KEY ("point_id") REFERENCES "patrol_points"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patrol_records" ADD CONSTRAINT "patrol_records_scanned_by_id_fkey" FOREIGN KEY ("scanned_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patrol_exceptions" ADD CONSTRAINT "patrol_exceptions_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "patrol_tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

