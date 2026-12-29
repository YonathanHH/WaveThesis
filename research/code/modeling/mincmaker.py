from t2data import*

#import .dat file
dat = t2data('file.dat')

#Specify the parameters
vol_fraction = [0.3,0.3,0.4]
spacing = 10
num_fracture_planes = 2
#block input could also be efficiently inputted using TIM
blocks = dat.grid.blocklist[:-1]
matrix_blockname = None
minc_rockname = None
proximity = None
#atmos_vol must be specified to determine the volume of blocks that included in boundary
#conditions
atmos_vol = 3.3e0
#INCON could be included if needed
incon = None
fracture_connection_distance = 0.3

dat.grid.minc(vol_fraction,spacing,num_fracture_planes,blocks,matrix_blockname,minc_rockname,
proximity,atmos_vol,incon,fracture_connection_distance)
#write the MINC dat file
dat.write('fileMINC.dat')
