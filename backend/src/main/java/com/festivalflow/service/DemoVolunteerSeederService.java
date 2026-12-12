package com.festivalflow.service;

import com.festivalflow.entity.ActivityEntity;
import com.festivalflow.entity.CompatibilityScoreEntity;
import com.festivalflow.entity.VolunteerEntity;
import com.festivalflow.repository.ActivityRepository;
import com.festivalflow.repository.CompatibilityScoreRepository;
import com.festivalflow.repository.VolunteerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class DemoVolunteerSeederService {

    private static final List<String> DEPARTMENTS = List.of(
            "Registration Team",
            "Stage Management",
            "Photography & Media",
            "Technical Support",
            "Crowd Management",
            "Hospitality",
            "Logistics",
            "Social Media",
            "Sponsorship",
            "Event Coordination"
    );

    private static final List<String> FIRST_NAMES = List.of(
            "Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun",
            "Sai", "Reyansh", "Ayaan", "Krishna", "Ishaan",
            "Ananya", "Diya", "Saanvi", "Aadhya", "Kiara",
            "Myra", "Pari", "Ira", "Navya", "Meera",
            "Rohan", "Kabir", "Dev", "Karan", "Nikhil",
            "Siddharth", "Pranav", "Varun", "Tanmay", "Harsh",
            "Nandini", "Ishita", "Ritika", "Tanvi", "Shruti",
            "Pooja", "Kavya", "Aditi", "Simran", "Nisha",
            "Yash", "Om", "Manav", "Tushar", "Gaurav",
            "Zoya", "Tara", "Rhea", "Sana", "Kriti"
    );

    private static final List<String> LAST_NAMES = List.of(
            "Mehta", "Sharma", "Patel", "Verma", "Nair",
            "Kulkarni", "Joshi", "Rao", "Desai", "Singh",
            "Iyer", "Kapoor", "Malhotra", "Bhat", "Chopra",
            "Reddy", "Menon", "Gupta", "Banerjee", "Saxena"
    );

    private static final List<String> SKILLS_BY_DEPT = List.of(
            "Check-in,Communication,Onboarding",
            "Stage Cueing,Backstage Ops,Mic Handoff",
            "DSLR,Lighting,Video Editing",
            "Networking,AV Systems,Troubleshooting",
            "Queue Control,Safety Marshaling,Gate Ops",
            "Guest Relations,VIP Lounge,Catering",
            "Inventory,Transport,Supply Chain",
            "Reels,Copywriting,Live Stories",
            "Partner Liaison,Booth Setup,Branding",
            "Scheduling,Team Sync,Announcements"
    );

    private static final List<String> EXPERIENCES = List.of("Senior", "Intermediate", "Junior");
    private static final List<String> AVAILABILITIES = List.of("Full Day", "Morning & Afternoon", "Afternoon & Evening", "Weekend Only");
    private static final List<String> ATTENDANCE = List.of("Present", "Present", "Present", "Pending", "Absent");
    private static final List<String> ROLES = List.of("Coordinator", "Operations Associate", "Lead Support", "Field Volunteer", "Desk Specialist");

    private final VolunteerRepository volunteerRepository;
    private final ActivityRepository activityRepository;
    private final CompatibilityScoreRepository compatibilityRepository;
    private final FestivalDataService dataService;
    private final AuditService auditService;

    public DemoVolunteerSeederService(
            VolunteerRepository volunteerRepository,
            ActivityRepository activityRepository,
            CompatibilityScoreRepository compatibilityRepository,
            FestivalDataService dataService,
            AuditService auditService
    ) {
        this.volunteerRepository = volunteerRepository;
        this.activityRepository = activityRepository;
        this.compatibilityRepository = compatibilityRepository;
        this.dataService = dataService;
        this.auditService = auditService;
    }

    @Transactional
    public Map<String, Object> seed50DemoVolunteers() {
        String festId = dataService.getActiveFestivalId();
        List<ActivityEntity> activities = activityRepository.findByFestivalId(festId);
        int created = 0;

        for (int i = 0; i < 50; i++) {
            String id = String.format("demo-v%02d", i + 1);
            if (volunteerRepository.existsById(id)) {
                continue;
            }
            String first = FIRST_NAMES.get(i % FIRST_NAMES.size());
            String last = LAST_NAMES.get((i * 3) % LAST_NAMES.size());
            String fullName = first + " " + last;
            String email = (first + "." + last + (i + 1) + "@example.com").toLowerCase();
            int deptIdx = i % DEPARTMENTS.size();
            String dept = DEPARTMENTS.get(deptIdx);

            VolunteerEntity v = new VolunteerEntity();
            v.setId(id);
            v.setFestivalId(festId);
            v.setFullName(fullName);
            v.setEmail(email);
            v.setPhone(String.format("+91-900001%04d", i + 1));
            v.setDepartment(dept);
            v.setTeamName(dept);
            v.setRoleTitle(ROLES.get(i % ROLES.size()));
            v.setSkills(SKILLS_BY_DEPT.get(deptIdx));
            v.setExperienceLevel(EXPERIENCES.get(i % EXPERIENCES.size()));
            v.setPreferredActivities(dept);
            v.setAvailability(AVAILABILITIES.get(i % AVAILABILITIES.size()));
            v.setAccountStatus("Active");
            v.setAttendanceStatus(ATTENDANCE.get(i % ATTENDANCE.size()));
            v.setNotes("Synthetic demo volunteer record #" + (i + 1));
            v.setDemo(true);
            volunteerRepository.save(v);
            created++;

            for (int j = 0; j < activities.size(); j++) {
                ActivityEntity a = activities.get(j);
                CompatibilityScoreEntity cs = new CompatibilityScoreEntity();
                cs.setFestivalId(festId);
                cs.setVolunteerId(id);
                cs.setActivityId(a.getId());
                cs.setScore(4 + ((i + j) % 7)); // 4..10
                cs.setCompatible((i + j) % 9 != 0);
                compatibilityRepository.save(cs);
            }
        }

        auditService.log("DEMO_VOLUNTEERS_SEEDED", "Volunteer", "batch-50", "Created " + created + " demo volunteers");
        return Map.of(
                "createdCount", created,
                "totalDemoVolunteers", volunteerRepository.countByIsDemoTrue(),
                "totalVolunteers", volunteerRepository.findByFestivalId(festId).size()
        );
    }

    @Transactional
    public Map<String, Object> resetDemoVolunteers() {
        volunteerRepository.deleteByIsDemoTrue();
        volunteerRepository.flush();
        Map<String, Object> result = seed50DemoVolunteers();
        auditService.log("DEMO_VOLUNTEERS_RESET", "Volunteer", "batch-50", "Reset 50 demo volunteers without touching real records");
        return result;
    }

    @Transactional
    public Map<String, Object> removeDemoVolunteers() {
        String festId = dataService.getActiveFestivalId();
        long beforeDemo = volunteerRepository.countByIsDemoTrue();
        volunteerRepository.deleteByIsDemoTrue();
        volunteerRepository.flush();
        long remaining = volunteerRepository.findByFestivalId(festId).size();
        auditService.log("DEMO_VOLUNTEERS_REMOVED", "Volunteer", "batch-demo",
                "Removed " + beforeDemo + " demo volunteers; preserved " + remaining + " legitimate volunteers");
        return Map.of(
                "removedCount", beforeDemo,
                "remainingVolunteers", remaining
        );
    }
}
