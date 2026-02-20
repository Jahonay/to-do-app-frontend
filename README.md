# React To-Do App with WordPress Backend

A modern, visually striking to-do application built with React and integrated with WordPress REST API for data persistence.

## Features

- ✨ Beautiful light-themed UI with animated backgrounds
- 🔐 User authentication with WordPress Application Passwords
- 👤 User-specific tasks - each user only sees their own tasks
- 📝 Create, read, update, and delete tasks
- 📋 Multi-field task support:
  - Task title (required)
  - Detailed description (optional)
  - Due date with visual indicators (optional)
  - Category tags (work, personal, development, documentation, general)
- ✅ Mark tasks as complete/incomplete
- 🔍 Filter tasks by status (All, Active, Completed)
- 🏷️ Filter tasks by category
- ⚠️ Automatic overdue detection with visual warnings
- 📊 Real-time statistics (total, active, completed, overdue)
- 🎯 Smart task sorting (overdue first, then by due date)
- 🔄 Full WordPress REST API integration
- 💾 Persistent data storage via WordPress database
- 🎨 Smooth animations and transitions
- 📱 Expandable task creation form

## Project Structure

```
├── todo-app.jsx              # React component
├── TodoApp.css               # Stylesheet
├── wordpress-tasks-api.php   # WordPress REST API endpoints
└── README.md                 # This file
```

## Setup Instructions

### Part 1: WordPress Backend Setup

1. **Add the PHP code to WordPress**
   
   You have two options:

   **Option A: Add to functions.php (Quick method)**
   - Copy the contents of `wordpress-tasks-api.php`
   - Paste into your theme's `functions.php` file
   - Uncomment this line: `add_action('after_setup_theme', 'create_tasks_table');`

   **Option B: Create a custom plugin (Recommended)**
   - Create a new folder in `wp-content/plugins/` called `tasks-api`
   - Save `wordpress-tasks-api.php` in that folder
   - Add plugin header to the top of the file:
     ```php
     <?php
     /**
      * Plugin Name: Tasks REST API
      * Description: Custom REST API for task management
      * Version: 1.0
      */
     ```
   - Activate the plugin from WordPress admin

2. **Create the database table**
   
   The table will be created automatically when you add the code and activate it. You can verify by running this SQL in phpMyAdmin:
   ```sql
   SHOW TABLES LIKE 'wp_tasks';
   ```

3. **Test the API endpoints**
   
   Your WordPress site will now have these endpoints (all require authentication):
   - `GET    /wp-json/tasks/v1/tasks` - Get all tasks for current user
   - `POST   /wp-json/tasks/v1/tasks` - Create a task for current user
   - `PUT    /wp-json/tasks/v1/tasks/{id}` - Update a task (if owned by user)
   - `DELETE /wp-json/tasks/v1/tasks/{id}` - Delete a task (if owned by user)

4. **Create an Application Password**
   
   In WordPress admin:
   - Go to Users → Profile
   - Scroll to "Application Passwords" section
   - Enter a name (e.g., "Task App")
   - Click "Add New Application Password"
   - **Save the generated password** - you'll need it to log in to the app
   
   Note: Application Passwords require WordPress 5.6+ and HTTPS (or localhost for development)

### Part 2: React Frontend Setup

1. **Install dependencies**
   
   Create a new React project or add to existing:
   ```bash
   npm create vite@latest my-todo-app -- --template react
   cd my-todo-app
   npm install
   npm install lucide-react
   ```

2. **Add the component**
   
   Copy both `todo-app.jsx` and `TodoApp.css` to your React project's `src` directory.

3. **Update API URLs**
   
   In `todo-app.jsx`, update these lines with your WordPress URL:
   ```javascript
   const WP_API_URL = 'https://your-wordpress-site.com/wp-json/wp/v2';
   const WP_CUSTOM_ENDPOINT = 'https://your-wordpress-site.com/wp-json/tasks/v1';
   ```

4. **Configure CORS**
   
   In `wordpress-tasks-api.php`, update the allowed origin to match your React app URL:
   ```php
   $allowed_origin = 'http://localhost:5173'; // For development
   // or
   $allowed_origin = 'https://your-react-app.com'; // For production
   ```

4. **Import and use the component**
   
   In your `src/App.jsx`:
   ```javascript
   import TodoApp from './todo-app';

   function App() {
     return <TodoApp />;
   }

   export default App;
   ```

5. **Run the app**
   ```bash
   npm run dev
   ```

6. **Log in**
   
   When you open the app, you'll see a login screen. Enter:
   - Your WordPress username
   - The Application Password you created in step 4 of Part 1
   
   Once authenticated, you'll see your personal task list.

### Part 3: Security & Authentication

⚠️ **Authentication is Required**

The app now requires WordPress authentication. Each user can only see and manage their own tasks.

**Authentication Method: Application Passwords**
- WordPress 5.6+ built-in feature
- Requires HTTPS in production (localhost works for dev)
- More secure than using regular passwords
- Can be revoked without changing account password

**Security Features:**
- User-specific data isolation
- Authentication required for all endpoints
- Ownership verification on update/delete
- Credentials stored securely in localStorage
- CORS configured for specific origins only

**Production Deployment Checklist:**

1. **Update CORS Origin**
   
   Change from localhost to your production URL:
   ```php
   $allowed_origin = 'https://your-production-domain.com';
   ```

2. **Enable HTTPS**
   
   Application Passwords require HTTPS. Ensure your WordPress site has an SSL certificate.

3. **Configure WordPress Permissions**
   
   Ensure users have appropriate capabilities:
   ```php
   // Optional: Restrict to specific user roles
   function tasks_permission_check($request) {
       return current_user_can('edit_posts'); // or 'read', etc.
   }
   ```

4. **Monitor Application Passwords**
   
   Regularly audit active application passwords in WordPress admin.

## API Reference

### GET /wp-json/tasks/v1/tasks
Get all tasks

**Response:**
```json
[
  {
    "id": 1,
    "text": "Complete project documentation",
    "description": "Write comprehensive README and API documentation",
    "due_date": "2024-01-20",
    "category": "documentation",
    "completed": false,
    "created_at": "2024-01-15 10:30:00"
  }
]
```

### POST /wp-json/tasks/v1/tasks
Create a new task

**Request Body:**
```json
{
  "text": "New task",
  "description": "Detailed description of the task",
  "due_date": "2024-01-25",
  "category": "work",
  "completed": false
}
```

**Response:**
```json
{
  "id": 2,
  "text": "New task",
  "description": "Detailed description of the task",
  "due_date": "2024-01-25",
  "category": "work",
  "completed": false,
  "created_at": "2024-01-15 11:00:00"
}
```

### PUT /wp-json/tasks/v1/tasks/{id}
Update a task

**Request Body:**
```json
{
  "text": "Updated task text",
  "description": "Updated description",
  "due_date": "2024-01-30",
  "category": "personal",
  "completed": true
}
```

### DELETE /wp-json/tasks/v1/tasks/{id}
Delete a task

**Response:**
```json
{
  "deleted": true,
  "id": 2
}
```

## Customization

### Task Fields

The app supports the following fields for each task:

- **text** (required): The task title/name
- **description** (optional): A longer description of the task
- **due_date** (optional): ISO date format (YYYY-MM-DD)
- **category** (required, default: 'general'): Task category for organization
- **completed** (boolean): Whether the task is complete

### Categories

Default categories included:
- **general** - Default category (gray)
- **work** - Work-related tasks (red)
- **personal** - Personal tasks (teal)
- **development** - Development/coding tasks (yellow)
- **documentation** - Documentation tasks (green)

To add more categories, update two places in `todo-app.jsx`:

1. Add to the category select dropdown:
```javascript
<select>
  <option value="general">General</option>
  <option value="your-category">Your Category</option>
</select>
```

2. Add a color in the `getCategoryColor` function:
```javascript
const getCategoryColor = (category) => {
  const colors = {
    work: '#FF6B6B',
    'your-category': '#YOUR_COLOR',
    // ... other categories
  };
  return colors[category] || '#95A5A6';
};
```

### Changing Colors

The app uses CSS custom properties. Update these in the component:
- Background gradient: `background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)'`
- Primary color: `#4ECDC4` (teal)
- Secondary color: `#FF6B6B` (red)
- Accent color: `#FFE66D` (yellow)

### Changing Fonts

The app uses:
- Display: `'Orbitron'` - For the main heading
- Body: `'Space Mono'` - For all other text

Update the Google Fonts import to use different fonts:
```javascript
@import url('https://fonts.googleapis.com/css2?family=YourFont:wght@400;700&display=swap');
```

## Troubleshooting

### 401 Authentication Errors - Step-by-Step Fix

If you're getting 401 errors when trying to log in, follow these steps:

**Step 1: Verify Application Password Setup**
1. Go to WordPress Admin → Users → Profile
2. Scroll to "Application Passwords" section
3. Create a NEW Application Password (name it "Task App Test")
4. **Important**: Copy the generated password EXACTLY as shown (including spaces)
5. When entering in the app, paste it exactly (spaces and all)

**Step 2: Test Authentication Endpoint**
Open this URL in your browser (replace with your domain):
```
https://your-wordpress-site.com/wp-json/tasks/v1/auth-test
```

This will show you diagnostic information. Look for:
- `application_passwords_available`: Should be `true`
- `is_https`: Should be `true` (or you're on localhost)
- `wordpress_version`: Should be 5.6 or higher

**Step 3: Check CORS Configuration**
1. Open `wordpress-tasks-api.php`
2. Find the `$allowed_origin` variable (appears twice)
3. Make sure BOTH instances match your React app URL EXACTLY:
   ```php
   $allowed_origin = 'http://localhost:5173'; // For Vite
   // or
   $allowed_origin = 'http://localhost:3000'; // For Create React App
   ```

**Step 4: Apache Server Fix (if applicable)**
If you're on Apache, the Authorization header might be stripped. Add this to your WordPress `.htaccess` file (right after `RewriteEngine On`):

```apache
RewriteCond %{HTTP:Authorization} ^(.*)
RewriteRule .* - [e=HTTP_AUTHORIZATION:%1]
```

**Step 5: Alternative wp-config.php Fix**
If `.htaccess` doesn't work, add this to `wp-config.php` (before "That's all, stop editing!"):

```php
// Enable Authorization header for Application Passwords
if (isset($_SERVER['HTTP_AUTHORIZATION'])) {
    list($_SERVER['PHP_AUTH_USER'], $_SERVER['PHP_AUTH_PW']) = 
        explode(':', base64_decode(substr($_SERVER['HTTP_AUTHORIZATION'], 6)));
}
```

**Step 6: Check Browser Console**
The login now logs detailed information to the browser console:
1. Open browser Developer Tools (F12)
2. Go to Console tab
3. Try logging in
4. Look for error messages - they'll tell you what's failing

**Step 7: Common Issues & Solutions**

| Issue | Solution |
|-------|----------|
| Application Password field not showing | Update WordPress to 5.6+ |
| "Application Passwords unavailable" | Enable HTTPS or use localhost |
| CORS errors in console | Check `$allowed_origin` matches exactly |
| 401 with correct password | Try Apache/wp-config fixes above |
| Network error | Check API URL is correct in React app |

**Step 8: Test with cURL**
Test authentication directly with cURL (replace values):

```bash
curl -X GET https://your-wordpress-site.com/wp-json/tasks/v1/auth-test \
  -H "Authorization: Basic $(echo -n 'username:applicationpassword' | base64)"
```

Should return JSON with `authentication_test: "SUCCESS"`.

### Authentication Issues

**"Invalid username or application password"**
1. Verify you're using an Application Password, not your regular WordPress password
2. Ensure the username is correct (case-sensitive)
3. Check that Application Passwords are enabled in WordPress (requires WP 5.6+)
4. For localhost development, ensure you're using HTTP (HTTPS required for production)

**Can't create Application Password**
1. Requires WordPress 5.6 or higher
2. Requires HTTPS (or localhost for testing)
3. May be disabled by hosting provider - contact support

**Login works but tasks don't load**
1. Check browser console for CORS errors
2. Verify CORS origin matches your React app URL exactly
3. Ensure `credentials: 'include'` is in all fetch requests

### CORS Errors
If you see CORS errors in the browser console:
1. Verify the CORS headers are added in WordPress
2. Check that your WordPress site allows REST API access
3. Ensure the API URLs in the React app are correct

### Tasks Not Saving
1. Check browser console for errors
2. Verify the database table exists
3. Test API endpoints directly with curl or Postman
4. Check WordPress debug.log for PHP errors

### API 404 Errors
1. Check WordPress permalink settings (go to Settings > Permalinks and click Save)
2. Verify the REST API is enabled
3. Test base endpoint: `https://yoursite.com/wp-json/`

## License

MIT

## Support

For issues or questions, check:
- WordPress REST API documentation: https://developer.wordpress.org/rest-api/
- React documentation: https://react.dev/
