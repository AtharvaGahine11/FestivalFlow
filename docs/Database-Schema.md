# Database Schema Documentation — FestivalFlow

## 1. Migration & Engine
- **Migration Tool:** Flyway (`V1__init_schema.sql`, `V2__certificates_and_demo_volunteers.sql`)
- **ORM:** Spring Data JPA + Hibernate (`spring.jpa.hibernate.ddl-auto=validate`)
- **Production Database:** PostgreSQL (`--spring.profiles.active=postgres`)
- **Zero-Config Local Mode:** H2 in `MODE=PostgreSQL` so the project runs immediately without a separate local Postgres daemon.

## 2. Normalized Tables (22 Entities)
1. `roles` (`id`, `name`) — `ROLE_ADMIN`, `ROLE_TEAM_LEADER`, `ROLE_VOLUNTEER`
2. `users` (`id`, `username`, `email`, `password_hash`, `full_name`, `role_id`, `enabled`, `created_at`, `updated_at`)
3. `festivals` (`id`, `name`, `theme`, `event_date`, `location`, `description`, `is_demo`, `active`, `created_at`)
4. `teams` (`id`, `festival_id`, `name`, `department`, `leader_user_id`, `description`, `created_at`)
5. `volunteers` (`id`, `user_id`, `festival_id`, `full_name`, `email`, `phone`, `department`, `skills`, `experience_level`, `preferred_activities`, `availability`, `emergency_contact`, `account_status`, `attendance_status`, `notes`, `is_demo`, `registered_at`)
6. `team_memberships` (`id`, `team_id`, `volunteer_id`, `joined_at`)
7. `activities` (`id`, `festival_id`, `team_id`, `name`, `description`, `location`, `start_time`, `end_time`, `required_capacity`, `required_skills`, `mandatory`, `priority`, `created_at`)
8. `activity_slots` (`id`, `activity_id`, `slot_label`, `slot_index`, `mandatory`)
9. `compatibility_scores` (`id`, `festival_id`, `volunteer_id`, `activity_id`, `score`, `compatible`, `updated_at`)
10. `allocation_runs` (`id`, `festival_id`, `run_code`, `feasible`, `total_score`, `greedy_score`, `theoretical_states`, `reachable_states`, `processed_states`, `execution_time_ns`, `config_json`, `is_demo`, `created_at`)
11. `assignments` (`id`, `allocation_run_id`, `volunteer_id`, `activity_id`, `score`, `status`, `assigned_at`)
12. `shifts` (`id`, `festival_id`, `activity_id`, `title`, `shift_type`, `shift_date`, `start_time`, `end_time`, `capacity`)
13. `shift_requests` (`id`, `shift_id`, `volunteer_id`, `request_type`, `reason`, `status`, `reviewed_by`, `created_at`)
14. `qr_credentials` (`id`, `volunteer_id`, `festival_id`, `token`, `active`, `issued_at`, `revoked_at`)
15. `attendance_records` (`id`, `volunteer_id`, `festival_id`, `shift_id`, `status`, `check_in_time`, `check_out_time`, `method`, `verified_by`, `notes`)
16. `tasks` (`id`, `festival_id`, `team_id`, `activity_id`, `title`, `description`, `priority`, `deadline`, `status`, `attachment_url`, `completion_proof`, `created_by`, `created_at`)
17. `task_assignments` (`id`, `task_id`, `volunteer_id`, `assigned_at`)
18. `emergency_requests` (`id`, `festival_id`, `assignment_id`, `affected_volunteer_id`, `activity_id`, `requested_by`, `reason`, `status`, `replacement_volunteer_id`, `approved_by`, `created_at`, `resolved_at`)
19. `venue_locations` (`id`, `festival_id`, `name`, `category`, `x_coord`, `y_coord`, `description`, `verified`)
20. `notifications` (`id`, `user_id`, `target_role`, `title`, `message`, `category`, `is_read`, `created_at`)
21. `certificates` (`id`, `certificate_code`, `volunteer_id`, `festival_id`, `role_title`, `activity_name`, `template_id`, `certificate_type`, `department`, `festival_name`, `festival_dates`, `custom_message`, `signatory_name`, `signatory_designation`, `verification_status`, `pdf_storage_ref`, `qr_verification_url`, `revoked_at`, `revoke_reason`, `is_demo`, `issued_by`, `issued_at`)
22. `certificate_templates` (`id`, `name`, `template_type`, `branding_config`, `message_template`, `signatory_name`, `signatory_designation`, `logo_data_url`, `signature_data_url`, `active`, `created_at`)
23. `certificate_audits` (`id`, `certificate_id`, `action`, `performed_by`, `reason`, `created_at`)
24. `audit_logs` (`id`, `actor_username`, `actor_role`, `action`, `entity_type`, `entity_id`, `details`, `created_at`)
