#Import the required script
from t2grids import *
import numpy as np

#Import the geometry
geo=mulgrid('non_refinedgrid.dat')
#Import the polygon that wants to be refined
columns_refine=np.loadtxt('polygon.dat',delimiter=',')
#Optionally you can print this to make sure it is the right blocks to refine
print(columns_refine)
#finds the skinny columns to refined
skinny_columns=geo.columns_in_polygon(columns_refine)
print (skinny_columns)
geo.refine(skinny_columns)
geo.write('refinedgrid.dat')
