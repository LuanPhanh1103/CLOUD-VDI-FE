# Debug Form Issues

## Checklist for App Form

### 1. Form Fields Added ✅
- [x] `code` field - already existed
- [x] `runType` field - added with ROLE/PLAYBOOK options
- [x] `roleName` field - conditional, shows when runType = ROLE
- [x] `playbookPath` field - conditional, shows when runType = PLAYBOOK
- [x] `requiredVars` field - already existed

### 2. Default Values ✅
```javascript
{
  code: "",
  name: "",
  actionType: "CONFIG",
  winVersion: [],
  linuxVersion: [],
  requiredVars: [],
  enabled: true,
  runType: "ROLE",
  roleName: "",
  playbookPath: null,
}
```

### 3. Form Logic ✅
- When runType changes to ROLE:
  - Show roleName field
  - Hide playbookPath field
  - Set playbookPath = null
  - Set roleName = ""

- When runType changes to PLAYBOOK:
  - Show playbookPath field
  - Hide roleName field
  - Set roleName = null
  - Set playbookPath = ""

### 4. Submit Logic ✅
```javascript
const formattedData = {
  ...data,
  roleName: data.runType === 'ROLE' ? data.roleName : null,
  playbookPath: data.runType === 'PLAYBOOK' ? data.playbookPath : null,
};
```

### 5. Edit Logic ✅
When editing an app, form resets with:
- All existing app data
- Proper runType value
- Proper roleName/playbookPath values

### 6. Validation ✅
- runType is required
- When runType = ROLE, roleName is required
- When runType = PLAYBOOK, playbookPath is required

## Expected JSON Output

### For ROLE type:
```json
{
  "code": "change_password",
  "name": "Change Local Admin Password",
  "actionType": "CONFIG",
  "winVersion": ["2022", "2019", "10", "11"],
  "linuxVersion": [],
  "requiredVars": ["account_name", "new_password"],
  "enabled": true,
  "runType": "ROLE",
  "roleName": "change_password",
  "playbookPath": null
}
```

### For PLAYBOOK type:
```json
{
  "code": "install_chrome",
  "name": "Google Chrome",
  "actionType": "INSTALL",
  "winVersion": ["10", "11"],
  "linuxVersion": [],
  "requiredVars": [],
  "enabled": true,
  "runType": "PLAYBOOK",
  "roleName": null,
  "playbookPath": "/path/to/chrome-playbook.yml"
}
```

## Troubleshooting

If form still doesn't show new fields:
1. Check browser console for errors
2. Verify React app has recompiled
3. Clear browser cache
4. Check if validation schema is properly imported
5. Verify all imports are correct

## Files Modified
- `src/types/app.ts` - Updated App interface
- `src/lib/validations/app.ts` - Updated validation schema
- `src/views/apps/page.tsx` - Added new form fields
- `src/views/apps/AppForm.tsx` - Updated component (if used)
- `src/views/apps/columns.tsx` - Updated table columns
- `src/views/apps/AppDetail.tsx` - Updated detail view
