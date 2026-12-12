package com.festivalflow.service;

import com.festivalflow.entity.*;
import com.festivalflow.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Component
public class DataSeederService implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final FestivalRepository festivalRepository;
    private final TeamRepository teamRepository;
    private final VolunteerRepository volunteerRepository;
    private final TeamMembershipRepository membershipRepository;
    private final ActivityRepository activityRepository;
    private final CompatibilityScoreRepository compatibilityRepository;
    private final ShiftRepository shiftRepository;
    private final TaskRepository taskRepository;
    private final TaskAssignmentRepository taskAssignmentRepository;
    private final VenueLocationRepository venueRepository;
    private final NotificationRepository notificationRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeederService(
            RoleRepository roleRepository,
            UserRepository userRepository,
            FestivalRepository festivalRepository,
            TeamRepository teamRepository,
            VolunteerRepository volunteerRepository,
            TeamMembershipRepository membershipRepository,
            ActivityRepository activityRepository,
            CompatibilityScoreRepository compatibilityRepository,
            ShiftRepository shiftRepository,
            TaskRepository taskRepository,
            TaskAssignmentRepository taskAssignmentRepository,
            VenueLocationRepository venueRepository,
            NotificationRepository notificationRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.roleRepository = roleRepository;
        this.userRepository = userRepository;
        this.festivalRepository = festivalRepository;
        this.teamRepository = teamRepository;
        this.volunteerRepository = volunteerRepository;
        this.membershipRepository = membershipRepository;
        this.activityRepository = activityRepository;
        this.compatibilityRepository = compatibilityRepository;
        this.shiftRepository = shiftRepository;
        this.taskRepository = taskRepository;
        this.taskAssignmentRepository = taskAssignmentRepository;
        this.venueRepository = venueRepository;
        this.notificationRepository = notificationRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (roleRepository.count() > 0) {
            return;
        }
        seedDemoWorld();
    }

    @Transactional
    public void seedDemoWorld() {
        RoleEntity adminRole = roleRepository.findByName("ROLE_ADMIN")
                .orElseGet(() -> roleRepository.save(new RoleEntity("ROLE_ADMIN")));
        RoleEntity leaderRole = roleRepository.findByName("ROLE_TEAM_LEADER")
                .orElseGet(() -> roleRepository.save(new RoleEntity("ROLE_TEAM_LEADER")));
        RoleEntity volRole = roleRepository.findByName("ROLE_VOLUNTEER")
                .orElseGet(() -> roleRepository.save(new RoleEntity("ROLE_VOLUNTEER")));

        String demoHash = passwordEncoder.encode("festival2026");

        UserEntity admin = createUserIfMissing("u-admin", "admin", "admin@festivalflow.edu", "Festival Director", adminRole, demoHash);
        UserEntity leader = createUserIfMissing("u-leader", "leader", "leader@festivalflow.edu", "Kabir Sharma (Stage Lead)", leaderRole, demoHash);
        UserEntity uAtharva = createUserIfMissing("u-atharva", "atharva", "atharva@fest.edu", "Atharva", volRole, demoHash);
        UserEntity uRahul = createUserIfMissing("u-rahul", "rahul", "rahul@fest.edu", "Rahul", volRole, demoHash);
        UserEntity uPriya = createUserIfMissing("u-priya", "priya", "priya@fest.edu", "Priya", volRole, demoHash);

        FestivalEntity fest = new FestivalEntity();
        fest.setId("fest-1");
        fest.setName("UtsavTech Annual Cultural & Tech Fest 2026");
        fest.setTheme("Innovation, Culture & Community");
        fest.setEventDate("2026-12-18");
        fest.setLocation("University Main Campus");
        fest.setDescription("Flagship 3-day university festival requiring optimal volunteer deployment across 8 core operational slots.");
        fest.setDemo(true);
        fest.setActive(true);
        festivalRepository.save(fest);

        // Teams
        TeamEntity tStage = saveTeam("t-stage", fest.getId(), "Stage & Audio Ops", "Production", leader.getId(), "Main auditorium & soundboard operations");
        TeamEntity tReg = saveTeam("t-reg", fest.getId(), "Registration & Guest Care", "Hospitality", null, "Participant check-in and VIP reception");
        TeamEntity tMedia = saveTeam("t-media", fest.getId(), "Media & Photography", "Media", null, "DSLR coverage, reels, and live social updates");
        TeamEntity tSafety = saveTeam("t-safety", fest.getId(), "Safety & Logistics", "Operations", null, "Crowd control, gates, and equipment logistics");

        // Volunteers
        List<VolunteerEntity> vols = List.of(
                makeVol("v1", uAtharva.getId(), fest.getId(), "Atharva", "atharva@fest.edu", "+91-9876500001", "Production", "Leadership,Coordination,Tech", "Senior", "Registration Desk,Technical Support", "Full Day", "Parent: +91-9876509901", "Active", "Present", "Lead student coordinator"),
                makeVol("v2", uRahul.getId(), fest.getId(), "Rahul", "rahul@fest.edu", "+91-9876500002", "Production", "Stage Ops,Audio,MC", "Senior", "Stage Management,Crowd Management", "Full Day", "Parent: +91-9876509902", "Active", "Present", "Experienced in auditorium events"),
                makeVol("v3", uPriya.getId(), fest.getId(), "Priya", "priya@fest.edu", "+91-9876500003", "Media", "DSLR,Editing,Visuals", "Intermediate", "Photography,Social Media Coverage", "Morning & Afternoon", "Parent: +91-9876509903", "Active", "Present", "Campus media club head"),
                makeVol("v4", null, fest.getId(), "Aditya", "aditya@fest.edu", "+91-9876500004", "Production", "Networking,AV,Troubleshooting", "Senior", "Technical Support,Stage Management", "Full Day", "Parent: +91-9876509904", "Active", "Present", "IT & sound systems specialist"),
                makeVol("v5", null, fest.getId(), "Sneha", "sneha@fest.edu", "+91-9876500005", "Hospitality", "Communication,Guest Relations", "Intermediate", "Hospitality,Registration Desk", "Full Day", "Parent: +91-9876509905", "Active", "Present", "Fluent in 3 languages"),
                makeVol("v6", null, fest.getId(), "Neha", "neha@fest.edu", "+91-9876500006", "Media", "Content,Reels,Design", "Junior", "Social Media Coverage,Photography", "Afternoon & Evening", "Parent: +91-9876509906", "Active", "Pending", "Social media strategist"),
                makeVol("v7", null, fest.getId(), "Arjun", "arjun@fest.edu", "+91-9876500007", "Operations", "Crowd Control,Safety,Logistics", "Senior", "Crowd Management,Logistics", "Full Day", "Parent: +91-9876509907", "Active", "Present", "NCC cadet & sports captain"),
                makeVol("v8", null, fest.getId(), "Riya", "riya@fest.edu", "+91-9876500008", "Operations", "Supply Chain,Scheduling,Hospitality", "Intermediate", "Logistics,Hospitality", "Full Day", "Parent: +91-9876509908", "Active", "Pending", "Operations & inventory lead")
        );
        volunteerRepository.saveAll(vols);

        // Team memberships (leader's team t-stage has Atharva, Rahul, Aditya)
        linkMember(tStage.getId(), "v1");
        linkMember(tStage.getId(), "v2");
        linkMember(tStage.getId(), "v4");
        linkMember(tReg.getId(), "v5");
        linkMember(tMedia.getId(), "v3");
        linkMember(tMedia.getId(), "v6");
        linkMember(tSafety.getId(), "v7");
        linkMember(tSafety.getId(), "v8");

        // Activities
        List<ActivityEntity> acts = List.of(
                makeAct("a1", fest.getId(), tReg.getId(), "Registration Desk", "Check-in, badge printing, and participant onboarding", "Main Atrium", "08:30", "12:30", "Communication,Coordination", true, 9),
                makeAct("a2", fest.getId(), tStage.getId(), "Stage Management", "Cueing performers, backstage flow, and mic handoffs", "Main Auditorium", "09:00", "17:00", "Stage Ops,Audio", true, 10),
                makeAct("a3", fest.getId(), tMedia.getId(), "Photography", "Event photography and key speaker coverage", "Campus Wide", "09:00", "18:00", "DSLR,Visuals", true, 7),
                makeAct("a4", fest.getId(), tSafety.getId(), "Crowd Management", "Queue discipline, entry gates, and safety marshaling", "Entry Gates A & B", "09:00", "18:00", "Crowd Control,Safety", true, 9),
                makeAct("a5", fest.getId(), tStage.getId(), "Technical Support", "Projectors, Wi-Fi, soundboard, and live-stream health", "Auditorium & Labs", "08:30", "18:00", "Networking,Troubleshooting", true, 10),
                makeAct("a6", fest.getId(), tReg.getId(), "Hospitality", "VIP guest reception, speaker lounge, and refreshments", "VIP Lounge", "09:00", "16:00", "Guest Relations,Communication", false, 6),
                makeAct("a7", fest.getId(), tMedia.getId(), "Social Media Coverage", "Live stories, reels, and real-time festival updates", "Media Booth", "10:00", "18:00", "Content,Reels", false, 5),
                makeAct("a8", fest.getId(), tSafety.getId(), "Logistics", "Equipment transport, stage props, and supply inventory", "Operations Bay", "08:00", "17:00", "Supply Chain,Scheduling", true, 8)
        );
        activityRepository.saveAll(acts);

        int[][] matrixScores = {
                { 9, 7, 4, 6, 8, 7, 5, 6 },
                { 6, 10, 3, 8, 7, 5, 4, 6 },
                { 5, 4, 10, 3, 4, 6, 9, 4 },
                { 5, 9, 4, 5, 10, 4, 5, 7 },
                { 9, 5, 5, 4, 3, 10, 7, 5 },
                { 6, 4, 9, 3, 4, 6, 10, 4 },
                { 5, 6, 3, 10, 5, 4, 3, 9 },
                { 7, 5, 4, 7, 5, 8, 5, 10 }
        };
        boolean[][] matrixCompat = {
                { true, true, true, true, true, true, true, true },
                { true, true, false, true, true, true, false, true },
                { true, false, true, false, false, true, true, false },
                { true, true, false, true, true, false, true, true },
                { true, true, true, false, false, true, true, true },
                { true, false, true, false, false, true, true, false },
                { true, true, false, true, true, false, false, true },
                { true, true, true, true, true, true, true, true }
        };
        for (int i = 0; i < vols.size(); i++) {
            for (int j = 0; j < acts.size(); j++) {
                CompatibilityScoreEntity cs = new CompatibilityScoreEntity();
                cs.setFestivalId(fest.getId());
                cs.setVolunteerId(vols.get(i).getId());
                cs.setActivityId(acts.get(j).getId());
                cs.setScore(matrixScores[i][j]);
                cs.setCompatible(matrixCompat[i][j]);
                compatibilityRepository.save(cs);
            }
        }

        // Shifts
        shiftRepository.saveAll(List.of(
                makeShift("sh-1", fest.getId(), "a1", "Morning Check-In Shift", "Morning", "2026-12-18", "08:30", "12:30", 2),
                makeShift("sh-2", fest.getId(), "a2", "Main Stage Afternoon Shift", "Afternoon", "2026-12-18", "12:30", "17:00", 2),
                makeShift("sh-3", fest.getId(), "a5", "Evening Concert Tech Shift", "Evening", "2026-12-18", "17:00", "21:30", 2)
        ));

        // Tasks
        TaskEntity tk1 = makeTask("tk-1", fest.getId(), tStage.getId(), "a2", "Stage Mic & Wireless Check", "Test 6 wireless mics before opening ceremony.", "High", "2026-12-18 08:45", "In Progress", leader.getUsername());
        TaskEntity tk2 = makeTask("tk-2", fest.getId(), tReg.getId(), "a1", "Prepare VIP Lanyards", "Sort 150 speaker & guest badges at Main Atrium.", "Medium", "2026-12-18 08:30", "Pending", admin.getUsername());
        TaskEntity tk3 = makeTask("tk-3", fest.getId(), tStage.getId(), "a5", "Live Stream Encoder Test", "Verify OBS bitrate and backup hotspot.", "High", "2026-12-18 08:30", "Completed", leader.getUsername());
        taskRepository.saveAll(List.of(tk1, tk2, tk3));

        assignTask(tk1.getId(), "v2");
        assignTask(tk3.getId(), "v1");
        assignTask(tk3.getId(), "v4");

        // Venue Locations (Sample demo locations clearly marked verified=false)
        venueRepository.saveAll(List.of(
                makeLoc("loc-1", fest.getId(), "Main Auditorium Stage", "Stage", 50, 28, "Primary keynote & cultural stage (Demo Location)", false),
                makeLoc("loc-2", fest.getId(), "Main Atrium Registration", "Registration", 24, 62, "Participant check-in & badge desk (Demo Location)", false),
                makeLoc("loc-3", fest.getId(), "First Aid & Medical Tent", "Medical", 80, 72, "On-site medical support station (Demo Location)", false),
                makeLoc("loc-4", fest.getId(), "North Emergency Exit", "Emergency Exit", 15, 18, "Primary evacuation gate (Demo Location)", false),
                makeLoc("loc-5", fest.getId(), "Media & Live Booth", "Activity Area", 74, 34, "Photography & social coverage hub (Demo Location)", false)
        ));

        // Notifications
        NotificationEntity n1 = new NotificationEntity();
        n1.setId("notif-" + UUID.randomUUID().toString().substring(0, 6));
        n1.setTargetRole("ROLE_ADMIN");
        n1.setTitle("Demo Festival Loaded");
        n1.setMessage("UtsavTech 2026 sample dataset initialized with 8 volunteers and 8 activity teams.");
        n1.setCategory("SYSTEM");
        notificationRepository.save(n1);
    }

    private UserEntity createUserIfMissing(String id, String username, String email, String fullName, RoleEntity role, String hash) {
        return userRepository.findByUsername(username).orElseGet(() -> {
            UserEntity u = new UserEntity();
            u.setId(id);
            u.setUsername(username);
            u.setEmail(email);
            u.setFullName(fullName);
            u.setRole(role);
            u.setPasswordHash(hash);
            u.setEnabled(true);
            return userRepository.save(u);
        });
    }

    private TeamEntity saveTeam(String id, String festId, String name, String dept, String leaderId, String desc) {
        TeamEntity t = new TeamEntity();
        t.setId(id);
        t.setFestivalId(festId);
        t.setName(name);
        t.setDepartment(dept);
        t.setLeaderUserId(leaderId);
        t.setDescription(desc);
        return teamRepository.save(t);
    }

    private VolunteerEntity makeVol(String id, String userId, String festId, String name, String email, String phone,
                                    String dept, String skills, String exp, String pref, String avail, String emergency,
                                    String accStatus, String attStatus, String notes) {
        VolunteerEntity v = new VolunteerEntity();
        v.setId(id);
        v.setUserId(userId);
        v.setFestivalId(festId);
        v.setFullName(name);
        v.setEmail(email);
        v.setPhone(phone);
        v.setDepartment(dept);
        v.setSkills(skills);
        v.setExperienceLevel(exp);
        v.setPreferredActivities(pref);
        v.setAvailability(avail);
        v.setEmergencyContact(emergency);
        v.setAccountStatus(accStatus);
        v.setAttendanceStatus(attStatus);
        v.setNotes(notes);
        v.setDemo(false);
        return v;
    }

    private void linkMember(String teamId, String volId) {
        TeamMembershipEntity m = new TeamMembershipEntity();
        m.setTeamId(teamId);
        m.setVolunteerId(volId);
        membershipRepository.save(m);
    }

    private ActivityEntity makeAct(String id, String festId, String teamId, String name, String desc, String loc,
                                   String start, String end, String skills, boolean mandatory, int priority) {
        ActivityEntity a = new ActivityEntity();
        a.setId(id);
        a.setFestivalId(festId);
        a.setTeamId(teamId);
        a.setName(name);
        a.setDescription(desc);
        a.setLocation(loc);
        a.setStartTime(start);
        a.setEndTime(end);
        a.setRequiredCapacity(1);
        a.setRequiredSkills(skills);
        a.setMandatory(mandatory);
        a.setPriority(priority);
        return a;
    }

    private ShiftEntity makeShift(String id, String festId, String actId, String title, String type, String date, String start, String end, int cap) {
        ShiftEntity s = new ShiftEntity();
        s.setId(id);
        s.setFestivalId(festId);
        s.setActivityId(actId);
        s.setTitle(title);
        s.setShiftType(type);
        s.setShiftDate(date);
        s.setStartTime(start);
        s.setEndTime(end);
        s.setCapacity(cap);
        return s;
    }

    private TaskEntity makeTask(String id, String festId, String teamId, String actId, String title, String desc,
                                String priority, String deadline, String status, String createdBy) {
        TaskEntity t = new TaskEntity();
        t.setId(id);
        t.setFestivalId(festId);
        t.setTeamId(teamId);
        t.setActivityId(actId);
        t.setTitle(title);
        t.setDescription(desc);
        t.setPriority(priority);
        t.setDeadline(deadline);
        t.setStatus(status);
        t.setCreatedBy(createdBy);
        return t;
    }

    private void assignTask(String taskId, String volId) {
        TaskAssignmentEntity ta = new TaskAssignmentEntity();
        ta.setTaskId(taskId);
        ta.setVolunteerId(volId);
        taskAssignmentRepository.save(ta);
    }

    private VenueLocationEntity makeLoc(String id, String festId, String name, String cat, double x, double y, String desc, boolean verified) {
        VenueLocationEntity l = new VenueLocationEntity();
        l.setId(id);
        l.setFestivalId(festId);
        l.setName(name);
        l.setCategory(cat);
        l.setXCoord(x);
        l.setYCoord(y);
        l.setDescription(desc);
        l.setVerified(verified);
        return l;
    }
}
