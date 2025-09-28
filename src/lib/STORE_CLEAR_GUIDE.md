# Store Clear Logic - Hướng dẫn sử dụng

## Tổng quan

Đã thêm logic để clear hết data trên tất cả stores khi user đăng xuất, tránh trường hợp data cũ còn lại khi đăng nhập với role khác.

## Các thay đổi đã thực hiện

### 1. Tạo utility function `clearAllStores`
- File: `src/lib/store-utils.ts`
- Function này sẽ reset tất cả stores về trạng thái ban đầu
- Được gọi trong auth-store khi logout

### 2. Cập nhật auth-store
- File: `src/stores/auth-store.ts`
- Thêm import `clearAllStores`
- Cập nhật function `logout` để gọi `clearAllStores()` trước khi clear auth state

### 3. Thêm reset function cho tất cả stores
Đã thêm `reset()` function cho các stores sau:
- `src/stores/permissions-store.ts`
- `src/stores/projects-store.ts`
- `src/stores/users-store.ts`
- `src/stores/roles-store.ts`
- `src/stores/virtual-desktops-store.ts`

### 4. Test component
- File: `src/components/common/store-clear-test.tsx`
- Component để test logic clear stores
- Chỉ nên sử dụng trong development

## Cách hoạt động

1. Khi user click logout hoặc gọi `logout()` function
2. `clearAllStores()` sẽ được gọi trước
3. Tất cả stores sẽ được reset về trạng thái ban đầu
4. Auth store sẽ được clear
5. User được redirect về login page

## Stores được clear

- ✅ Apps Store
- ✅ Permissions Store  
- ✅ Projects Store
- ✅ Users Store
- ✅ Roles Store
- ✅ Virtual Desktops Store
- ❌ Region Store (không clear vì là user preference)

## Lợi ích

- Tránh data leakage giữa các user sessions
- Đảm bảo user mới không thấy data của user cũ
- Tăng security và privacy
- Tránh confusion khi switch giữa các roles

## Sử dụng

Logic này hoạt động tự động khi user logout. Không cần thay đổi gì thêm trong code hiện tại.

Để test, có thể sử dụng component `StoreClearTest` trong development.
