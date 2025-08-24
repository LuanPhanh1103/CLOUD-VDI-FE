# Hệ Thống Permission Linh Hoạt - VDI Cloud MobiFone

## 🎯 Tổng Quan

Hệ thống permission được thiết kế để **linh hoạt và động**, lấy permissions từ API thay vì hardcode. Role `admin` vẫn có thể truy cập tất cả các tính năng.

## 🚀 Ưu Điểm Của Cách Tiếp Cận Này

### ✅ **Linh Hoạt**
- Permissions được quản lý từ backend
- Có thể thêm/sửa/xóa permissions mà không cần deploy lại frontend
- Dễ dàng mở rộng và thay đổi

### ✅ **Dễ Sử Dụng**
- Không cần định nghĩa constants cho mỗi permission
- Tự động nhận diện permissions theo pattern
- Hỗ trợ nhiều loại permission checks

### ✅ **Scalable**
- Có thể thêm modules mới dễ dàng
- Không bị giới hạn bởi hardcoded permissions
- Tự động group permissions theo module

## 🔧 Cách Sử Dụng

### 1. **Hook usePermissions**

```tsx
import { usePermissions } from '@/hooks/usePermissions';

const MyComponent = () => {
  const { 
    hasPermission, 
    canCreate, 
    canRead, 
    canUpdate, 
    canDelete,
    canManageModule,
    getAllPermissions 
  } = usePermissions();

  // Kiểm tra permission cụ thể
  if (hasPermission('create_user')) {
    // User có quyền tạo user
  }

  // Kiểm tra action trên resource
  if (canCreate('user')) {
    // User có thể tạo user
  }

  // Kiểm tra module access
  if (canManageModule('user')) {
    // User có thể quản lý module user
  }

  // Lấy tất cả permissions
  const allPermissions = getAllPermissions();
};
```

### 2. **PermissionGuard Components**

```tsx
import { RequirePermission, RequireAnyPermission } from '@/components/common';

// Single permission
<RequirePermission permission="create_user">
  <Button>Create User</Button>
</RequirePermission>

// Multiple permissions (ANY)
<RequireAnyPermission permissions={['create_user', 'update_user']}>
  <Button>User Management</Button>
</RequireAnyPermission>

// Admin only
<AdminOnly>
  <Button>System Settings</Button>
</AdminOnly>
```

### 3. **Action-based Permission Checks**

```tsx
const { canCreate, canRead, canUpdate, canDelete } = usePermissions();

// Kiểm tra CRUD operations
{canCreate('user') && <Button>Create User</Button>}
{canRead('user') && <Button>View Users</Button>}
{canUpdate('user') && <Button>Edit User</Button>}
{canDelete('user') && <Button>Delete User</Button>}
```

### 4. **Module-based Permission Checks**

```tsx
const { canManageModule, getModulePermissions } = usePermissions();

// Kiểm tra module access
if (canManageModule('user')) {
  // User có thể quản lý module user
}

// Lấy tất cả permissions của module
const userPermissions = getModulePermissions('user');
```

## 📋 Permission Pattern

Hệ thống tự động nhận diện permissions theo pattern:

### **Action_Resource Pattern**
- `create_user` - Tạo user
- `read_user` - Đọc user
- `update_user` - Cập nhật user
- `delete_user` - Xóa user

### **Module-based Pattern**
- `user_management` - Quản lý user
- `project_admin` - Admin project
- `vdi_operator` - Operator VDI

### **Custom Pattern**
- `admin` - Admin role
- `super_user` - Super user
- `audit_log` - Audit log access

## 🎨 Ví Dụ Thực Tế

### **User Management Page**
```tsx
const UsersPage = () => {
  const { canCreate, canRead, canUpdate, canDelete, canManageModule } = usePermissions();

  return (
    <div>
      <h1>User Management</h1>
      
      {canManageModule('user') && (
        <div className="space-y-4">
          {canCreate('user') && (
            <Button>Create User</Button>
          )}
          
          {canRead('user') && (
            <Button variant="outline">View Users</Button>
          )}
          
          {canUpdate('user') && (
            <Button variant="outline">Edit User</Button>
          )}
          
          {canDelete('user') && (
            <Button variant="destructive">Delete User</Button>
          )}
        </div>
      )}
    </div>
  );
};
```

### **Navigation Menu**
```tsx
const Sidebar = () => {
  const { canManageModule } = usePermissions();

  return (
    <nav>
      <ul>
        <li>Dashboard</li>
        
        {canManageModule('user') && (
          <li>👥 User Management</li>
        )}
        
        {canManageModule('project') && (
          <li>📁 Project Management</li>
        )}
        
        {canManageModule('virtual') && (
          <li>🖥️ Virtual Desktops</li>
        )}
        
        <AdminOnly>
          <li>⚙️ System Administration</li>
        </AdminOnly>
      </ul>
    </nav>
  );
};
```

## 🔐 Logic Admin Role

Role `admin` vẫn có thể truy cập tất cả:

```typescript
export const hasPermission = (user: AuthUser | null, permission: PermissionName): boolean => {
  if (!user) return false;
  
  // Admin role can do everything
  if (user.role?.name === 'admin') return true;
  
  // Check if user has the specific permission
  return user.permissions.some(p => p.name === permission);
};
```

## 🚀 Kết Luận

Hệ thống permission mới:
- ✅ **Linh hoạt** - Permissions từ API
- ✅ **Dễ sử dụng** - Không cần hardcode
- ✅ **Scalable** - Dễ mở rộng
- ✅ **Type-safe** - Full TypeScript support
- ✅ **Performance** - Memoized checks
- ✅ **Admin override** - Admin có tất cả quyền

**Không cần định nghĩa permissions cứng, chỉ cần sử dụng theo pattern và lấy từ API!** 🎉
