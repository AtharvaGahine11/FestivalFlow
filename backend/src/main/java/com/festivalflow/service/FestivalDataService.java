package com.festivalflow.service;

import com.festivalflow.entity.*;
import com.festivalflow.exception.ResourceNotFoundException;
import com.festivalflow.exception.ValidationException;
import com.festivalflow.model.*;
import com.festivalflow.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class FestivalDataService {

    private final FestivalRepository festivalRepository;
    private final VolunteerRepository volunteerRepository;
    private final ActivityRepository activityRepository;
    private final CompatibilityScoreRepository compatibilityRepository;
    private final DataSeederService seederService;
    private AllocationConfig config = new AllocationConfig();

    public FestivalDataService(
            FestivalRepository festivalRepository,
            VolunteerRepository volunteerRepository,
            ActivityRepository activityRepository,
            CompatibilityScoreRepository compatibilityRepository,
            DataSeederService seederService
    ) {
        this.festivalRepository = festivalRepository;
        this.volunteerRepository = volunteerRepository;
        this.activityRepository = activityRepository;
        this.compatibilityRepository = compatibilityRepository;
        this.seederService = seederService;
    }

    @Transactional
    public void loadDemoData() {
        compatibilityRepository.deleteAll();
        activityRepository.deleteAll();
        volunteerRepository.deleteAll();
        festivalRepository.deleteAll();
        config = new AllocationConfig();
        seederService.seedDemoWorld();
    }

    public List<Festival> getFestivals() {
        return festivalRepository.findAll().stream().map(this::toFestivalModel).toList();
    }

    public String getActiveFestivalId() {
        return getActiveFestival().getId();
    }

    public Festival getActiveFestival() {
        return festivalRepository.findFirstByActiveTrue()
                .map(this::toFestivalModel)
                .orElseGet(() -> {
                    List<FestivalEntity> all = festivalRepository.findAll();
                    return all.isEmpty()
                            ? new Festival("fest-1", "FestivalFlow Event", "", "", "", "")
                            : toFestivalModel(all.get(0));
                });
    }

    @Transactional
    public Festival addFestival(Festival festival) {
        festivalRepository.findAll().forEach(f -> {
            f.setActive(false);
            festivalRepository.save(f);
        });
        String id = (festival.getId() == null || festival.getId().isBlank())
                ? "fest-" + UUID.randomUUID().toString().substring(0, 6)
                : festival.getId();
        FestivalEntity e = new FestivalEntity();
        e.setId(id);
        e.setName(festival.getName());
        e.setTheme(festival.getTheme());
        e.setEventDate(festival.getDate());
        e.setLocation(festival.getLocation());
        e.setDescription(festival.getDescription());
        e.setActive(true);
        e.setDemo(false);
        return toFestivalModel(festivalRepository.save(e));
    }

    @Transactional
    public Festival activateFestival(String id) {
        FestivalEntity target = festivalRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Festival not found: " + id));
        festivalRepository.findAll().forEach(f -> {
            f.setActive(f.getId().equals(id));
            festivalRepository.save(f);
        });
        return toFestivalModel(target);
    }

    public List<Volunteer> getVolunteers() {
        String festId = getActiveFestival().getId();
        return volunteerRepository.findByFestivalId(festId).stream().map(this::toVolunteerModel).toList();
    }

    public VolunteerEntity getVolunteerEntity(String id) {
        return volunteerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Volunteer not found: " + id));
    }

    @Transactional
    public Volunteer addVolunteer(Volunteer volunteer) {
        String festId = getActiveFestival().getId();
        String id = (volunteer.getId() == null || volunteer.getId().isBlank())
                ? "v-" + UUID.randomUUID().toString().substring(0, 6)
                : volunteer.getId();
        if (volunteerRepository.existsById(id)) {
            throw new ValidationException("Volunteer ID already exists: " + id);
        }
        VolunteerEntity e = new VolunteerEntity();
        e.setId(id);
        e.setFestivalId(festId);
        applyVolunteerFields(e, volunteer);
        VolunteerEntity saved = volunteerRepository.save(e);

        for (ActivityEntity a : activityRepository.findByFestivalId(festId)) {
            CompatibilityScoreEntity cs = new CompatibilityScoreEntity();
            cs.setFestivalId(festId);
            cs.setVolunteerId(saved.getId());
            cs.setActivityId(a.getId());
            cs.setScore(5);
            cs.setCompatible(true);
            compatibilityRepository.save(cs);
        }
        return toVolunteerModel(saved);
    }

    @Transactional
    public Volunteer updateVolunteer(String id, Volunteer updated) {
        VolunteerEntity e = volunteerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Volunteer not found: " + id));
        applyVolunteerFields(e, updated);
        return toVolunteerModel(volunteerRepository.save(e));
    }

    @Transactional
    public void deleteVolunteer(String id) {
        if (!volunteerRepository.existsById(id)) {
            throw new ResourceNotFoundException("Volunteer not found: " + id);
        }
        volunteerRepository.deleteById(id);
    }

    public List<ActivitySlot> getActivities() {
        String festId = getActiveFestival().getId();
        return activityRepository.findByFestivalId(festId).stream().map(this::toActivityModel).toList();
    }

    @Transactional
    public ActivitySlot addActivity(ActivitySlot activity) {
        String festId = getActiveFestival().getId();
        String id = (activity.getId() == null || activity.getId().isBlank())
                ? "a-" + UUID.randomUUID().toString().substring(0, 6)
                : activity.getId();
        if (activityRepository.existsById(id)) {
            throw new ValidationException("Activity ID already exists: " + id);
        }
        ActivityEntity e = new ActivityEntity();
        e.setId(id);
        e.setFestivalId(festId);
        applyActivityFields(e, activity);
        ActivityEntity saved = activityRepository.save(e);

        for (VolunteerEntity v : volunteerRepository.findByFestivalId(festId)) {
            CompatibilityScoreEntity cs = new CompatibilityScoreEntity();
            cs.setFestivalId(festId);
            cs.setVolunteerId(v.getId());
            cs.setActivityId(saved.getId());
            cs.setScore(5);
            cs.setCompatible(true);
            compatibilityRepository.save(cs);
        }
        return toActivityModel(saved);
    }

    @Transactional
    public ActivitySlot updateActivity(String id, ActivitySlot updated) {
        ActivityEntity e = activityRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Activity not found: " + id));
        applyActivityFields(e, updated);
        return toActivityModel(activityRepository.save(e));
    }

    @Transactional
    public void deleteActivity(String id) {
        if (!activityRepository.existsById(id)) {
            throw new ResourceNotFoundException("Activity not found: " + id);
        }
        activityRepository.deleteById(id);
    }

    public List<CompatibilityCell> getCompatibilityList() {
        String festId = getActiveFestival().getId();
        List<CompatibilityScoreEntity> rows = compatibilityRepository.findByFestivalId(festId);
        Map<String, CompatibilityScoreEntity> map = new HashMap<>();
        for (CompatibilityScoreEntity r : rows) {
            map.put(r.getVolunteerId() + "::" + r.getActivityId(), r);
        }

        List<CompatibilityCell> list = new ArrayList<>();
        for (Volunteer v : getVolunteers()) {
            for (ActivitySlot a : getActivities()) {
                CompatibilityScoreEntity cs = map.get(v.getId() + "::" + a.getId());
                list.add(cs != null
                        ? new CompatibilityCell(v.getId(), a.getId(), cs.getScore(), cs.isCompatible())
                        : new CompatibilityCell(v.getId(), a.getId(), 5, true));
            }
        }
        return list;
    }

    @Transactional
    public CompatibilityCell updateCompatibility(String volunteerId, String activityId, int score, boolean compatible) {
        if (!volunteerRepository.existsById(volunteerId)) {
            throw new ResourceNotFoundException("Volunteer not found: " + volunteerId);
        }
        if (!activityRepository.existsById(activityId)) {
            throw new ResourceNotFoundException("Activity not found: " + activityId);
        }
        if (score < config.getMinScore() || score > config.getMaxScore()) {
            throw new ValidationException(String.format("Score %d out of configured range [%d, %d]",
                    score, config.getMinScore(), config.getMaxScore()));
        }
        String festId = getActiveFestival().getId();
        CompatibilityScoreEntity cs = compatibilityRepository
                .findByFestivalIdAndVolunteerIdAndActivityId(festId, volunteerId, activityId)
                .orElseGet(() -> {
                    CompatibilityScoreEntity n = new CompatibilityScoreEntity();
                    n.setFestivalId(festId);
                    n.setVolunteerId(volunteerId);
                    n.setActivityId(activityId);
                    return n;
                });
        cs.setScore(score);
        cs.setCompatible(compatible);
        cs.setUpdatedAt(java.time.Instant.now());
        compatibilityRepository.save(cs);
        return new CompatibilityCell(volunteerId, activityId, score, compatible);
    }

    public AllocationConfig getConfig() { return config; }

    public void setConfig(AllocationConfig config) {
        if (config.getMinScore() > config.getMaxScore()) {
            throw new ValidationException("minScore cannot be greater than maxScore");
        }
        this.config = config;
    }

    public int[][] buildScoreMatrix() {
        List<Volunteer> vols = getVolunteers();
        List<ActivitySlot> acts = getActivities();
        Map<String, CompatibilityScoreEntity> map = compatMap();
        int[][] scores = new int[vols.size()][acts.size()];
        for (int i = 0; i < vols.size(); i++) {
            for (int j = 0; j < acts.size(); j++) {
                CompatibilityScoreEntity cs = map.get(vols.get(i).getId() + "::" + acts.get(j).getId());
                scores[i][j] = cs != null ? cs.getScore() : 0;
            }
        }
        return scores;
    }

    public boolean[][] buildCompatibilityMatrix() {
        List<Volunteer> vols = getVolunteers();
        List<ActivitySlot> acts = getActivities();
        Map<String, CompatibilityScoreEntity> map = compatMap();
        boolean[][] compat = new boolean[vols.size()][acts.size()];
        for (int i = 0; i < vols.size(); i++) {
            for (int j = 0; j < acts.size(); j++) {
                CompatibilityScoreEntity cs = map.get(vols.get(i).getId() + "::" + acts.get(j).getId());
                compat[i][j] = cs == null || cs.isCompatible();
            }
        }
        return compat;
    }

    private Map<String, CompatibilityScoreEntity> compatMap() {
        Map<String, CompatibilityScoreEntity> map = new HashMap<>();
        for (CompatibilityScoreEntity r : compatibilityRepository.findByFestivalId(getActiveFestival().getId())) {
            map.put(r.getVolunteerId() + "::" + r.getActivityId(), r);
        }
        return map;
    }

    private Festival toFestivalModel(FestivalEntity e) {
        return new Festival(e.getId(), e.getName(), e.getTheme(), e.getEventDate(), e.getLocation(), e.getDescription());
    }

    private Volunteer toVolunteerModel(VolunteerEntity e) {
        Volunteer v = new Volunteer(
                e.getId(),
                e.getFullName(),
                e.getEmail(),
                splitCsv(e.getSkills()),
                e.getExperienceLevel(),
                splitCsv(e.getPreferredActivities()),
                e.getAvailability(),
                e.getAttendanceStatus(),
                e.getAccountStatus(),
                e.getNotes()
        );
        v.setPhone(e.getPhone());
        v.setDepartment(e.getDepartment());
        v.setRoleTitle(e.getRoleTitle() != null ? e.getRoleTitle() : "Festival Volunteer");
        v.setTeamName(e.getTeamName());
        v.setDemoData(e.isDemo());
        v.setRegisteredAt(e.getRegisteredAt() != null ? e.getRegisteredAt().toString() : null);
        return v;
    }

    private void applyVolunteerFields(VolunteerEntity e, Volunteer v) {
        e.setFullName(v.getName());
        e.setEmail(v.getEmail());
        e.setPhone(v.getPhone());
        e.setDepartment(v.getDepartment());
        if (v.getRoleTitle() != null) e.setRoleTitle(v.getRoleTitle());
        if (v.getTeamName() != null) e.setTeamName(v.getTeamName());
        e.setSkills(v.getSkills() != null ? String.join(",", v.getSkills()) : "");
        e.setExperienceLevel(v.getExperienceLevel() != null ? v.getExperienceLevel() : "Intermediate");
        e.setPreferredActivities(v.getPreferredActivities() != null ? String.join(",", v.getPreferredActivities()) : "");
        e.setAvailability(v.getAvailability() != null ? v.getAvailability() : "Full Day");
        e.setAttendanceStatus(v.getAttendanceStatus() != null ? v.getAttendanceStatus() : "Pending");
        e.setAccountStatus(v.getVolunteerStatus() != null ? v.getVolunteerStatus() : "Active");
        e.setNotes(v.getNotes());
    }

    private ActivitySlot toActivityModel(ActivityEntity e) {
        String timeSlot = (e.getStartTime() != null && e.getEndTime() != null)
                ? e.getStartTime() + " - " + e.getEndTime()
                : "";
        return new ActivitySlot(
                e.getId(),
                e.getName(),
                e.getDescription(),
                splitCsv(e.getRequiredSkills()),
                e.getPriority(),
                e.isMandatory(),
                timeSlot,
                e.getLocation()
        );
    }

    private void applyActivityFields(ActivityEntity e, ActivitySlot a) {
        e.setName(a.getName());
        e.setDescription(a.getDescription());
        e.setRequiredSkills(a.getRequiredSkills() != null ? String.join(",", a.getRequiredSkills()) : "");
        e.setPriority(a.getPriority());
        e.setMandatory(a.isMandatory());
        e.setLocation(a.getLocation());
        if (a.getTimeSlot() != null && a.getTimeSlot().contains("-")) {
            String[] parts = a.getTimeSlot().split("-", 2);
            e.setStartTime(parts[0].trim());
            e.setEndTime(parts[1].trim());
        } else {
            e.setStartTime("09:00");
            e.setEndTime("17:00");
        }
    }

    private List<String> splitCsv(String val) {
        if (val == null || val.isBlank()) return new ArrayList<>();
        return Arrays.stream(val.split(",")).map(String::trim).filter(s -> !s.isEmpty()).toList();
    }
}
