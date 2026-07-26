// src/components/Header.js
import React, { useState } from 'react';
import { Link as RouterLink, useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar,
  Box,
  Toolbar,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Container,
  useMediaQuery,
  Drawer,
  List,
  ListItemIcon,
  Divider,
  ListItemText,
  ListItem,
  ListItemButton,
  Typography
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import {
  Menu as MenuIcon,
  Person,
  Logout,
  Home,
  FilterAlt,
  Favorite,
  Login,
  LocationCity as LocationCityIcon,
  HolidayVillage as HolidayVillageIcon,
  ContactSupport as ContactSupportIcon,
  PersonAdd
} from '@mui/icons-material';
import { useMyContext } from '../context/MyContext';
import logo from './logo.png';

const Header = () => {
  const { isLogin, userData, logout } = useMyContext();
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation(); // استخدام useLocation لمعرفة المسار الحالي
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  const [anchorEl, setAnchorEl] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  
  const handleMenu = (event) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);
  const handleDrawerToggle = () => setMobileOpen(open => !open);
  const handleLogout = () => {
    logout();
    handleClose();
    navigate('/');
  };

  // تحديد ما إذا كان العنصر نشطًا أم لا
  const isActive = (path) => {
    // تحقق من المسار الرئيسي فقط إذا كان المسار الحالي هو '/'
    if (path === '/' && location.pathname === '/') {
      return true;
    }
    // لبقية المسارات، نتحقق إذا كان المسار الحالي يبدأ بالمسار المعني
    // هذا يعني أن المسار /filter/advanced سيجعل زر البحث نشطًا
    return path !== '/' && location.pathname.startsWith(path);
  };

  const menuItems = [
    { text: 'الرئيسية',   icon: <Home />,               path: '/' },
    { text: 'البحث',      icon: <FilterAlt />,          path: '/filter' },
    { text: 'المدن',      icon: <LocationCityIcon />,   path: '/cities' },
    { text: 'القرى',      icon: <HolidayVillageIcon />, path: '/villages' },
    { text: 'المفضلة',    icon: <Favorite />,           path: '/wishlist' },
    { text: 'تواصل معنا', icon: <ContactSupportIcon />, path: '/contact' },
  ];

  // تنسيق العنصر النشط
  const activeStyle = {
    color: theme.palette.primary.main,
    borderBottom: `3px solid ${theme.palette.primary.main}`,
    fontWeight: 'bold',
    borderRadius: 0,
    paddingBottom: '8px',
    marginBottom: '-3px'
  };

  // محتوى الدروج
  const drawerContent = (
    <Box sx={{ width: 250 }} role="presentation" onClick={handleDrawerToggle}>
      <Box sx={{ display: 'flex', alignItems: 'center', p: 2 }}>
        <Typography
          variant="h6"
          sx={{
            color: theme.palette.primary.main,
            fontWeight: 'bold',
            mr: 1
          }}
        >
          Rivella Explore
        </Typography>
        <Box
          component="img"
          src={logo}
          alt="ريفــيلا للشاليهات"
          sx={{ height: 40, width: 'auto' }}
        />
      </Box>
      <Divider />
      <List>
        {menuItems.map(item => (
          <ListItem key={item.text} disablePadding>
            <ListItemButton 
              component={RouterLink} 
              to={item.path}
              sx={isActive(item.path) ? { 
                backgroundColor: theme.palette.action.selected,
                color: theme.palette.primary.main,
                '& .MuiListItemIcon-root': {
                  color: theme.palette.primary.main
                }
              } : {}}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItemButton>
          </ListItem>
        ))}
        {!isLogin && (
          <>
            <ListItem disablePadding>
              <ListItemButton 
                component={RouterLink} 
                to="/login"
                sx={isActive('/login') ? { 
                  backgroundColor: theme.palette.action.selected,
                  color: theme.palette.primary.main,
                  '& .MuiListItemIcon-root': {
                    color: theme.palette.primary.main
                  }
                } : {}}
              >
                <ListItemIcon><Login /></ListItemIcon>
                <ListItemText primary="تسجيل الدخول" />
              </ListItemButton>
            </ListItem>
            <ListItem disablePadding>
              <ListItemButton 
                component={RouterLink} 
                to="/register"
                sx={isActive('/register') ? { 
                  backgroundColor: theme.palette.action.selected,
                  color: theme.palette.primary.main,
                  '& .MuiListItemIcon-root': {
                    color: theme.palette.primary.main
                  }
                } : {}}
              >
                <ListItemIcon><PersonAdd /></ListItemIcon>
                <ListItemText primary="إنشاء حساب جديد" />
              </ListItemButton>
            </ListItem>
          </>
        )}
        {isLogin && (
          <>
            <ListItem disablePadding>
              <ListItemButton 
                component={RouterLink} 
                to="/profile"
                sx={isActive('/profile') ? { 
                  backgroundColor: theme.palette.action.selected,
                  color: theme.palette.primary.main,
                  '& .MuiListItemIcon-root': {
                    color: theme.palette.primary.main
                  }
                } : {}}
              >
                <ListItemIcon><Person /></ListItemIcon>
                <ListItemText primary="الحساب الشخصي" />
              </ListItemButton>
            </ListItem>
            <ListItem disablePadding>
              <ListItemButton onClick={handleLogout}>
                <ListItemIcon><Logout /></ListItemIcon>
                <ListItemText primary="تسجيل الخروج" />
              </ListItemButton>
            </ListItem>
          </>
        )}
      </List>
    </Box>
  );

  return (
    <AppBar 
      position="sticky" 
      color="default" 
      sx={{ backgroundColor: 'white', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}
    >
      <Container maxWidth="xl">
        <Toolbar
          disableGutters
          sx={{
            minHeight: { xs: 80, md: 100 },
            px: { xs: 1, md: 2 }
          }}
        >
          {/* Desktop: Logo + Title */}
          {!isMobile && (
            <Box
              component={RouterLink}
              to="/"
              sx={{ display: 'flex', alignItems: 'center', textDecoration: 'none', px: 2 }}
            >
              <Typography
                variant="h6"
                sx={{ color: theme.palette.primary.main, fontWeight: 'bold', mr: 1, mt: 1 }}
              >
                Rivella Explore
              </Typography>
              <Box component="img" src={logo} alt="ريفــيلا للشاليهات" sx={{ height: 50 }} />
            </Box>
          )}

          {/* Mobile menu */}
          {isMobile && (
            <>
              <IconButton
                size="large"
                edge="start"
                color="inherit"
                aria-label="menu"
                onClick={handleDrawerToggle}
                sx={{ mr: 1 }}
              >
                <MenuIcon />
              </IconButton>
              <Drawer
                anchor="left"
                open={mobileOpen}
                onClose={handleDrawerToggle}
              >
                {drawerContent}
              </Drawer>

              {/* Mobile Logo + Title */}
              <Box
                component={RouterLink}
                to="/"
                sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}
              >
                <Typography
                  variant="h6"
                  sx={{ color: theme.palette.primary.main, fontWeight: 'bold', mr: 1 }}
                >
                  Rivella Explore
                </Typography>
                <Box component="img" src={logo} alt="ريفــيلا للشاليهات" sx={{ height: 30, width: 'auto' }} />
              </Box>
            </>
          )}

          {/* Desktop menu items and auth buttons */}
          {!isMobile && (
            <>
              <Box sx={{ flexGrow: 1, display: 'flex', justifyContent: 'center' }}>
                {menuItems.map(item => (
                  <Button
                    key={item.text}
                    component={RouterLink}
                    to={item.path}
                    color="inherit"
                    sx={{ 
                      mx: 1,
                      ...(isActive(item.path) ? activeStyle : {})
                    }}
                    startIcon={item.icon}
                  >
                    {item.text}
                  </Button>
                ))}
              </Box>

              <Box sx={{ flexGrow: 0 }}>
                {isLogin ? (
                  <>
                    <Button 
                      startIcon={<Person />} 
                      onClick={handleMenu} 
                      color="inherit"
                      sx={isActive('/profile') ? activeStyle : {}}
                    >
                      {userData?.name || 'حسابي'}
                    </Button>
                    <Menu
                      anchorEl={anchorEl}
                      open={Boolean(anchorEl)}
                      onClose={handleClose}
                      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                      transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                    >
                      <MenuItem component={RouterLink} to="/profile" onClick={handleClose}>الحساب الشخصي</MenuItem>
                      {userData?.role === 'admin' && (
                        <MenuItem component={RouterLink} to="/admin" onClick={handleClose}>لوحة الإدارة</MenuItem>
                      )}
                      <MenuItem onClick={handleLogout}>تسجيل الخروج</MenuItem>
                    </Menu>
                  </>
                ) : (
                  <>
                    <Button
                      component={RouterLink}
                      to="/login"
                      color="inherit"
                      startIcon={<Login />}
                      sx={isActive('/login') ? activeStyle : {}}
                    >
                      تسجيل الدخول
                    </Button>
                    <Button
                      component={RouterLink}
                      to="/register"
                      color="inherit"
                      startIcon={<PersonAdd />}
                      sx={{ 
                        ml: 1,
                        ...(isActive('/register') ? activeStyle : {})
                      }}
                    >
                      إنشاء حساب جديد
                    </Button>
                  </>
                )}
              </Box>
            </>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Header;