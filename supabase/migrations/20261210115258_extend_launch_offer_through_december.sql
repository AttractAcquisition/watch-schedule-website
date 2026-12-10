update watch_launch.allocation
set closes_at = timestamptz '2027-01-01 00:00:00 Europe/Rome'
where id = 1;
