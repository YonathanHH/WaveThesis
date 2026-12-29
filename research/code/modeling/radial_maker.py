from t2data import *
from math import log10, log, pi, gamma, exp
import numpy as np
#Default parameters for Infinite extent radial model
skin_zone_radius = 5.0
model_extent = 20000.0
num_skin_blocks = 50
num_res_blocks = 100

#Parameters needed for the model
well_radius = 1.12 #in meter
layer_thickness = 0.25 #Meters of reservoirs
well_volume = 1.6786 #units m3

#Calculate the grid bloc
res_k_estimate = 5.0e-13 #reservoir permeability
sf = -2.0 #skin factor
n = 2.0
ks = res_k_estimate/(1+(sf/log(skin_zone_radius/well_radius)))
kskin = [ks]*3

#Define array for vertical thickness
dz = np.array([layer_thickness])
orig = np.array([0.,0.,-342.0])
#Create log spaced block radii in skin zone and reservoir zone (do not touch this)
skin_blks = np.logspace(log10(well_radius), log10(skin_zone_radius), num=
num_skin_blocks)
res_blks = np.logspace(log10(skin_zone_radius), log10(model_extent), num =\
num_res_blocks + 1)

#Create delta radius / dr
dr = [0.0]
dr[0] = well_radius
for i in range(1, len(skin_blks)):
    x = skin_blks[i] - skin_blks[i-1]
    dr.append(x)
for i in range(1, len(res_blks)):
    x = res_blks[i] - res_blks[i-1]
    dr.append(x)
#Fractional Dimension Calculation (Do not touch this)
all_blk_radii =[0.0]
all_blk_radii[0] = well_radius

for i in range(1, len(dr)):
    x = all_blk_radii[i-1] + dr[i]
    all_blk_radii.append(x)

#use radii to calculate original volumes
original_volumes = [0.0]
x = pi*layer_thickness*all_blk_radii[0]**2
original_volumes[0] = x

for i in range(1, len(all_blk_radii)):
    x = pi*layer_thickness*(all_blk_radii[i]**2 - all_blk_radii[i-1]**2)
    original_volumes.append(x)

#use radii to calculate original connection areas
original_conneareas = [0.0]
x = 2*pi*all_blk_radii[0]*layer_thickness
original_conneareas[0] = x

for i in range (1, len(all_blk_radii)):
    x=2*pi*all_blk_radii[i]*layer_thickness
    original_conneareas.append(x)

#Calculation of fractional dimension required in order to make the first connection area equal
#to the original area
first_connection = original_conneareas[0]
alpha_n = (2*(pi**(n/2)))/gamma(n/2)
b = exp((1/(3-n))*log(first_connection/(alpha_n*all_blk_radii[0]**(n-1))))

#Use radii to calculate FD Volumes
FD_vols = [0.0]

for i in range(1, len(all_blk_radii)):
    x = ((alpha_n*(b**(3-n)))/n)*(all_blk_radii[i]**(n-1)-all_blk_radii[i-1]**(n-1))
    FD_vols.append(x)

#Use radii to calculate FD connection areas
FD_conneareas = [0.0]
x = alpha_n*(b**(3-n))*(all_blk_radii[0]**(n-1))
FD_conneareas[0] = x

for i in range(1, len(all_blk_radii)):
    x = alpha_n*(b**(3-n))*(all_blk_radii[i]**(n-1))
    FD_conneareas.append(x)
#Create t2 dat file
dat = t2data()
dat.title = 'Radial Model'
dat.simulator = 'AUTOUGH2.2W'
dat.multi = {'eos': 'EW', 'num_components': 1, 'num_equations': 1, 'num_phases': 2,
'num_secondary_parameters': 6}
dat.start = True
#RPCAP
dat.relative_permeability = {'parameters': [0.5,0.0,1.0,0.5,0.0], 'type' : 1}
dat.capillarity = {'parameters': [0.0,0.0,1.0,0.0,0.0], 'type' : 1}
#Grid creation
dat.grid = t2grid().radial(dr, dz, convention = 2, origin = orig, case = 'A')

for blk in dat.grid.blocklist:
    i = int(blk.name[2:5])
    x = FD_vols[i-1]
    blk_volume = x

for conn in dat.grid.connectionlist:
    i = int(conn.block[0].name[2:5])
    x = FD_conneareas[i-1]
    conn.area = x

dat.grid.delete_rocktype('dfalt')
#Add rocktype
r1 = rocktype(name= 'RESER', permeability= [10.e-15]*3)
dat.grid.add_rocktype(r1)
for blk in dat.grid.blocklist[0:]:
    blk.rocktype = dat.grid.rocktype['RESER']
dat.parameter['default_incons'] = [initial_reservoir_pressure*1.e05,
initial_reservoir_temperature]
#add_generation
gen = t2generator(name = 'wel 1', block = dat.grid.blocklist[0].name,
                  type= 'MASS ',
                  rate = 0.5)

dat.add_generator(gen)
dat.write('radial.dat')
