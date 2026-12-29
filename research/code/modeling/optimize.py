#Import the required script
from t2grids import *
import numpy as np

#Import the geometry
geo=mulgrid('non_optimizedgrid.dat')
#Import the polygon that wants to be optimized
opt = np.loadtxt('polygon.dat',delimiter=',')
opt_nodes = geo.nodes_in_polygon(opt)
#Optionally you can print to make sure you get the right block to optimized
print(opt_nodes)

#Script for optimizing the grids
opt_nodes_list=[tempnode.name for tempnode in opt_nodes]
geo.optimize(opt_nodes_list, 1.0, 0.5, 0.0, False)
geo.write('optimizedgrid.dat')
