package com.festivalflow.controller;

import com.festivalflow.dto.AllocationResultDto;
import com.festivalflow.entity.VolunteerEntity;
import com.festivalflow.exception.ResourceNotFoundException;
import com.festivalflow.exception.ValidationException;
import com.festivalflow.model.Volunteer;
import com.festivalflow.repository.*;
import com.festivalflow.service.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api")
public class VolunteerController {

    private final FestivalDataService dataService;
    private final DemoVolunteerSeederService demoSeeder;
    private final AllocationService allocationService;
    private final OperationsService opsService;
    private final CertificateService certificateService;
    private final AttendanceRecordRepository attendanceRepository;
    private final UserRepository userRepository;
    private final VolunteerRepository volunteerRepository;
    private final TeamRepository teamRepository;

    public VolunteerController(
            FestivalDataService dataService,
            DemoVolunteerSeederService demoSeeder,
            AllocationService allocationService,
            OperationsService opsService,
            CertificateService certificateService,
            AttendanceRecordRepository attendanceRepository,
            UserRepository userRepository,
            VolunteerRepository volunteerRepository,
            TeamRepository teamRepository
    ) {
        this.dataService = dataService;
        this.demoSeeder = demoSeeder;
        this.allocationService = allocationService;
        this.opsService = opsService;
        this.certificateService = certificateService;
        this.attendanceRepository = attendanceRepository;
        this.userRepository = userRepository;
        this.volunteerRepository = volunteerRepository;
        this.teamRepository = teamRepository;
    }

    @GetMapping("/volunteers")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER')")
    public List<Volunteer> getVolunteers() {
        return dataService.getVolunteers();
    }

    @GetMapping("/volunteers/me")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER', 'VOLUNTEER')")
    public Volunteer getMyProfile(Authentication auth) {
        String userId = userRepository.findByUsername(auth.getName()).map(u -> u.getId()).orElse("");
        VolunteerEntity ve = volunteerRepository.findByUserId(userId)
                .orElseGet(() -> volunteerRepository.findAll().stream().findFirst().orElseThrow());
        return dataService.getVolunteers().stream()
                .filter(v -> v.getId().equals(ve.getId()))
                .findFirst()
                .orElseThrow();
    }

    @GetMapping("/volunteers/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER')")
    public Map<String, Object> getVolunteerDetail(@PathVariable String id) {
        Volunteer vol = dataService.getVolunteers().stream()
                .filter(v -> v.getId().equals(id))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Volunteer not found: " + id));

        Object assignment = allocationService.hasLatestResult()
                ? allocationService.getLatestResult().assignments().stream()
                        .filter(a -> a.volunteerId().equals(id)).findFirst().orElse(null)
                : null;

        Map<String, Object> detail = new LinkedHashMap<>();
        detail.put("profile", vol);
        detail.put("assignment", assignment);
        detail.put("attendanceHistory", attendanceRepository.findByVolunteerIdOrderByCheckInTimeDesc(id));
        detail.put("tasks", opsService.getTasks(id));
        detail.put("shifts", opsService.getShifts());
        detail.put("shiftRequests", opsService.getShiftRequests(id));
        detail.put("certificates", certificateService.listVolunteerCertificates(id));
        return detail;
    }

    @GetMapping("/volunteers/statistics")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER')")
    public Map<String, Object> getStatistics() {
        List<Volunteer> vols = dataService.getVolunteers();
        long assigned = 0;
        if (allocationService.hasLatestResult()) {
            AllocationResultDto res = allocationService.getLatestResult();
            assigned = res.assignedVolunteersCount();
        }
        long available = Math.max(0, vols.size() - assigned);
        long present = vols.stream().filter(v -> "Present".equalsIgnoreCase(v.getAttendanceStatus())).count();
        long absent = vols.stream().filter(v -> "Absent".equalsIgnoreCase(v.getAttendanceStatus())).count();
        long pending = vols.stream().filter(v -> "Pending".equalsIgnoreCase(v.getAttendanceStatus())).count();
        long deptCount = vols.stream().map(Volunteer::getDepartment).filter(Objects::nonNull).distinct().count();
        long certsIssued = certificateService.listFestivalCertificates().size();
        long demoCount = vols.stream().filter(Volunteer::isDemoData).count();

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalVolunteers", vols.size());
        stats.put("assignedVolunteers", assigned);
        stats.put("availableVolunteers", available);
        stats.put("pendingAllocation", available);
        stats.put("departmentCount", deptCount);
        stats.put("presentCount", present);
        stats.put("absentCount", absent);
        stats.put("pendingCheckInCount", pending);
        stats.put("certificatesIssued", certsIssued);
        stats.put("activeTeamsCount", teamRepository.findByFestivalId(dataService.getActiveFestivalId()).size());
        stats.put("demoVolunteersCount", demoCount);
        return stats;
    }

    @PostMapping("/volunteers")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Volunteer> addVolunteer(@Valid @RequestBody Volunteer volunteer) {
        return ResponseEntity.status(HttpStatus.CREATED).body(dataService.addVolunteer(volunteer));
    }

    @PutMapping("/volunteers/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER', 'VOLUNTEER')")
    public Volunteer updateVolunteer(@PathVariable String id, @Valid @RequestBody Volunteer volunteer) {
        return dataService.updateVolunteer(id, volunteer);
    }

    @DeleteMapping("/volunteers/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteVolunteer(@PathVariable String id) {
        dataService.deleteVolunteer(id);
    }

    @PostMapping("/volunteers/bulk-action")
    @PreAuthorize("hasRole('ADMIN')")
    @SuppressWarnings("unchecked")
    public Map<String, Object> bulkAction(@RequestBody Map<String, Object> body) {
        List<String> ids = (List<String>) body.get("volunteerIds");
        String department = (String) body.get("department");
        String attendanceStatus = (String) body.get("attendanceStatus");
        if (ids == null || ids.isEmpty()) {
            throw new ValidationException("No volunteers selected for bulk action.");
        }
        int updated = 0;
        for (String id : ids) {
            Optional<VolunteerEntity> opt = volunteerRepository.findById(id);
            if (opt.isPresent()) {
                VolunteerEntity v = opt.get();
                if (department != null && !department.isBlank()) v.setDepartment(department);
                if (attendanceStatus != null && !attendanceStatus.isBlank()) v.setAttendanceStatus(attendanceStatus);
                volunteerRepository.save(v);
                updated++;
            }
        }
        return Map.of("updatedCount", updated);
    }

    @PostMapping("/volunteers/import")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> importCsv(@RequestBody Map<String, String> body) {
        String csv = body.get("csv");
        if (csv == null || csv.isBlank()) {
            throw new ValidationException("CSV content is required.");
        }
        String[] lines = csv.split("\\r?\\n");
        int imported = 0;
        int skipped = 0;
        for (int i = 0; i < lines.length; i++) {
            String line = lines[i].trim();
            if (line.isEmpty() || (i == 0 && line.toLowerCase().startsWith("name"))) continue;
            String[] cols = line.split(",");
            String name = cols[0].trim();
            if (name.isEmpty()) { skipped++; continue; }
            String email = cols.length > 1 ? cols[1].trim() : "";
            if (!email.isEmpty() && volunteerRepository.findByEmail(email).isPresent()) {
                skipped++;
                continue;
            }
            Volunteer v = new Volunteer();
            v.setName(name);
            v.setEmail(email);
            v.setDepartment(cols.length > 2 ? cols[2].trim() : "Registration Team");
            v.setExperienceLevel(cols.length > 3 ? cols[3].trim() : "Intermediate");
            v.setAvailability(cols.length > 4 ? cols[4].trim() : "Full Day");
            dataService.addVolunteer(v);
            imported++;
        }
        return Map.of("importedCount", imported, "skippedCount", skipped);
    }

    @GetMapping("/volunteers/export")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER')")
    public ResponseEntity<String> exportCsv() {
        List<Volunteer> vols = dataService.getVolunteers();
        StringBuilder sb = new StringBuilder("ID,Name,Email,Department,Role,Experience,Availability,Attendance,Demo\n");
        for (Volunteer v : vols) {
            sb.append(String.format("\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",%s\n",
                    safe(v.getId()), safe(v.getName()), safe(v.getEmail()),
                    safe(v.getDepartment()), safe(v.getRoleTitle()), safe(v.getExperienceLevel()),
                    safe(v.getAvailability()), safe(v.getAttendanceStatus()), v.isDemoData()));
        }
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=festivalflow-volunteers.csv")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(sb.toString());
    }

    private String safe(String s) {
        return s == null ? "" : s.replace("\"", "\"\"");
    }

    // Controlled Demo Volunteer Endpoints
    @PostMapping("/demo/volunteers/seed")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> seedDemoVolunteers() {
        return demoSeeder.seed50DemoVolunteers();
    }

    @PostMapping("/demo/volunteers/reset")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> resetDemoVolunteers() {
        return demoSeeder.resetDemoVolunteers();
    }

    @DeleteMapping("/demo/volunteers")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> removeDemoVolunteers() {
        return demoSeeder.removeDemoVolunteers();
    }
}
