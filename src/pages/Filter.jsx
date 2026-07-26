// src/pages/Filter.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Container, Typography, Box, Grid, Card, Pagination, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useMyContext } from '../context/MyContext';
import FilterPanel from '../components/FilterPanel';
import ChaletCard from '../components/ChaletCard';
import Loader from '../components/Loader';

const Filter = () => {
  const { axiosInstance, filters, updateFilters } = useMyContext();
  const [loading, setLoading] = useState(false);
  const [loadingResults, setLoadingResults] = useState(false);
  const [filteredChalets, setFilteredChalets] = useState([]);
  const [isInitialized, setIsInitialized] = useState(false);
  
  // Pagination states
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  
  // Ref to track if this is the first load
  const isFirstLoad = useRef(true);
  
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Session Storage Keys
  const FILTER_SESSION_KEY = 'chalet_filters';
  const PAGE_SESSION_KEY = 'chalet_current_page';
  const SCROLL_POSITION_KEY = 'chalet_scroll_position';

  // Save current state to session storage
  const saveToSessionStorage = (filtersData, currentPage, scrollPosition = null) => {
    try {
      if (filtersData && Object.keys(filtersData).length > 0) {
        const hasActiveFilters = Object.values(filtersData).some(value => 
          value !== '' && value !== null && value !== undefined
        );
        if (hasActiveFilters) {
          sessionStorage.setItem(FILTER_SESSION_KEY, JSON.stringify(filtersData));
        } else {
          sessionStorage.removeItem(FILTER_SESSION_KEY);
        }
      }
      
      if (currentPage > 1) {
        sessionStorage.setItem(PAGE_SESSION_KEY, currentPage.toString());
      } else {
        sessionStorage.removeItem(PAGE_SESSION_KEY);
      }
      
      if (scrollPosition !== null) {
        sessionStorage.setItem(SCROLL_POSITION_KEY, scrollPosition.toString());
      }
    } catch (error) {
      console.error('Error saving to session storage:', error);
    }
  };

  // Load state from session storage
  const loadFromSessionStorage = () => {
    try {
      const savedFilters = sessionStorage.getItem(FILTER_SESSION_KEY);
      const savedPage = sessionStorage.getItem(PAGE_SESSION_KEY);
      const savedScrollPosition = sessionStorage.getItem(SCROLL_POSITION_KEY);
      
      return {
        filters: savedFilters ? JSON.parse(savedFilters) : {},
        page: savedPage ? parseInt(savedPage, 10) : 1,
        scrollPosition: savedScrollPosition ? parseInt(savedScrollPosition, 10) : 0
      };
    } catch (error) {
      console.error('Error loading from session storage:', error);
      return { filters: {}, page: 1, scrollPosition: 0 };
    }
  };

  // Clear session storage
  const clearSessionStorage = () => {
    try {
      sessionStorage.removeItem(FILTER_SESSION_KEY);
      sessionStorage.removeItem(PAGE_SESSION_KEY);
      sessionStorage.removeItem(SCROLL_POSITION_KEY);
    } catch (error) {
      console.error('Error clearing session storage:', error);
    }
  };

  // Check if filters are empty (for reset detection)
  const areFiltersEmpty = (filtersObj) => {
    return Object.keys(filtersObj).length === 0 || 
           Object.values(filtersObj).every(value => 
             value === '' || value === null || value === undefined
           );
  };

  // Save scroll position before navigation
  const saveScrollPosition = () => {
    const scrollPosition = window.pageYOffset;
    sessionStorage.setItem(SCROLL_POSITION_KEY, scrollPosition.toString());
  };

  // Restore scroll position
  const restoreScrollPosition = (position) => {
    setTimeout(() => {
      window.scrollTo(0, position);
      // Clear the saved scroll position after restoring
      sessionStorage.removeItem(SCROLL_POSITION_KEY);
    }, 100);
  };

  // Handle page change
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
    saveToSessionStorage(filters, newPage);
    
    // Smooth scroll to chalets section
    const chaletsSection = document.getElementById('chalets-section');
    if (chaletsSection) {
      chaletsSection.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  };

  // Fetch chalets with pagination
  const fetchChalets = async (currentPage = 1, currentFilters = {}) => {
    const isInitialFetch = !isInitialized && Object.keys(currentFilters).length === 0;
    
    if (isInitialFetch) {
      setLoading(true);
    } else {
      setLoadingResults(true);
    }
    
    try {
      // Convert filters object to URL parameters
      const params = new URLSearchParams();
      
      // Add pagination parameters
      params.append('page', currentPage);
      params.append('limit', '8'); // يمكنك تغيير العدد حسب احتياجك
      
      // Add any active filters
      Object.entries(currentFilters).forEach(([key, value]) => {
        if (value !== '' && value !== null && value !== undefined) {
          params.append(key, value);
        }
      });
      
      const response = await axiosInstance.get(`/chalet?${params.toString()}`);
      
      if (response.data.success) {
        setFilteredChalets(response.data.data);
        setTotalPages(response.data.totalPages || 1);
        setTotalResults(response.data.total || 0);
        
        // Save current state to session storage
        saveToSessionStorage(currentFilters, currentPage);
      }
    } catch (error) {
      console.error('Error fetching chalets:', error);
    } finally {
      setLoading(false);
      setLoadingResults(false);
      if (!isInitialized) {
        setIsInitialized(true);
      }
    }
  };

  // Initialize from session storage on mount
  useEffect(() => {
    const initialize = async () => {
      const { filters: savedFilters, page: savedPage, scrollPosition } = loadFromSessionStorage();
      
      // If we have saved filters, restore them to context
      if (Object.keys(savedFilters).length > 0) {
        updateFilters(savedFilters);
      }
      
      // Set the saved page
      setPage(savedPage);
      
      // Fetch chalets with saved data or defaults
      await fetchChalets(savedPage, savedFilters);
      
      // Restore scroll position if returning from chalet details
      if (scrollPosition > 0) {
        restoreScrollPosition(scrollPosition);
      }
      
      isFirstLoad.current = false;
    };
    
    initialize();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Add event listener to save scroll position before navigation
  useEffect(() => {
    const handleBeforeUnload = () => {
      saveScrollPosition();
    };

    // Listen for when user navigates to chalet details
    const handleLinkClick = (e) => {
      const link = e.target.closest('a');
      if (link && link.href.includes('/chalet/')) {
        saveScrollPosition();
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    document.addEventListener('click', handleLinkClick);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      document.removeEventListener('click', handleLinkClick);
    };
  }, []);

  // Fetch filtered chalets whenever filters change (except on initial load)
  useEffect(() => {
    // Skip if this is the initial mount or still loading
    if (isFirstLoad.current || loading) return;
    
    // If filters are reset (empty), clear session storage
    if (areFiltersEmpty(filters)) {
      clearSessionStorage();
      setPage(1);
      fetchChalets(1, {});
    } else {
      // Reset to page 1 when filters change
      setPage(1);
      const timerId = setTimeout(() => {
        fetchChalets(1, filters);
      }, 300); // Debounce API calls
      
      return () => clearTimeout(timerId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);
  
  // Fetch chalets when page changes (but not on initial mount)
  useEffect(() => {
    // Don't refetch if it's the initial render, still loading, or first load
    if (isFirstLoad.current || loading || !isInitialized) return;
    
    const timerId = setTimeout(() => {
      fetchChalets(page, filters);
    }, 100);
    
    return () => clearTimeout(timerId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  if (loading) return <Loader />;

  return (
    <Container maxWidth="xl" sx={{ py: 4, position: 'relative' }}>
      <Typography variant="h4" align="center" gutterBottom color="primary" sx={{ mb: 4 }}>
        ابحث عن شاليهك المثالي
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' } }}>
        {/* Filter Panel - Fixed while scrolling */}
        <Box
          sx={{
            width: { xs: '100%', md: '35%' },
            position: { xs: 'static', md: 'sticky' },
            top: '100px',
            left: { md: '0' },
            height: 'fit-content',
            maxHeight: { md: 'calc(100vh - 120px)' },
            overflowY: { md: 'auto' },
            zIndex: 10,
            order: { xs: 1, md: 1 },
            mb: { xs: 3, md: 0 },
            pr: { md: 3 }
          }}
        >
          <FilterPanel />
        </Box>
        
        {/* Main Content - Chalets with Pagination */}
        <Box 
          sx={{ 
            flexGrow: 1,
            width: { xs: '100%', md: '65%' },
            order: { xs: 2, md: 2 }
          }}
          id="chalets-section"
        >
          {loadingResults ? (
            <Box display="flex" justifyContent="center" my={4}>
              <Loader />
            </Box>
          ) : (
            <>
              {/* Results summary */}
              {totalResults > 0 && (
                <Typography variant="body2" color="text.secondary" mb={2}>
                  {totalResults} نتيجة • صفحة {page} من {totalPages}
                </Typography>
              )}
              
              {/* Chalets Grid */}
              <Grid 
                container 
                spacing={3} 
                justifyContent="flex-start"
                sx={{ mb: 3 }}
              >
                {filteredChalets.length > 0 ? (
                  filteredChalets.map((chalet) => (
                    <Grid
                      item
                      key={chalet._id}
                      xs={12}
                      sm={6}
                      md={6}
                      lg={6}
                      sx={{
                        display: 'flex',
                        height: '100%'
                      }}
                    >
                      <Box
                        sx={{
                          width: '100%',
                          display: 'flex',
                          flexDirection: 'column'
                        }}
                      >
                        <ChaletCard
                          chalet={chalet}
                          sx={{
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            minHeight: '420px'
                          }}
                        />
                      </Box>
                    </Grid>
                  ))
                ) : (
                  <Grid item xs={12}>
                    <Card 
                      elevation={0} 
                      sx={{ 
                        p: 4, 
                        textAlign: 'center', 
                        borderRadius: '16px', 
                        bgcolor: 'rgba(255,107,16,0.05)'
                      }}
                    >
                      <Typography variant="h6" color="text.secondary">
                        لم نجد شاليهات مطابقة
                      </Typography>
                    </Card>
                  </Grid>
                )}
              </Grid>
              
              {/* Pagination */}
              {filteredChalets.length > 0 && totalPages > 1 && (
                <Box display="flex" justifyContent="center" mt={5}>
                  <Pagination
                    count={totalPages}
                    page={page}
                    onChange={handleChangePage}
                    color="primary"
                    size={isMobile ? "medium" : "large"}
                    sx={{
                      '& .MuiPaginationItem-root': {
                        fontWeight: 'bold',
                        fontSize: '1.1rem'
                      },
                    }}
                  />
                </Box>
              )}
            </>
          )}
        </Box>
      </Box>
    </Container>
  );
};

export default Filter;