package de.it25a.planebook.persistence.plane.type

import de.it25a.planebook.domain.PlaneType
import org.jetbrains.exposed.v1.core.eq
import org.jetbrains.exposed.v1.jdbc.deleteWhere
import org.jetbrains.exposed.v1.jdbc.insert
import org.jetbrains.exposed.v1.jdbc.selectAll
import org.jetbrains.exposed.v1.jdbc.transactions.transaction

object PlaneTypeRepository {
    fun get(icaoName: String): PlaneType {
        return transaction {
            PlaneTypeTable
                .selectAll()
                .where { PlaneTypeTable.icaoName eq icaoName }
                .map { row ->
                    PlaneType(
                        icaoName = row[PlaneTypeTable.icaoName],
                        manufacturer = row[PlaneTypeTable.manufacturer]
                    )
                }
                .first()
        }
    }
    
    fun create(planeType: PlaneType) {
        transaction {
            PlaneTypeTable.insert {
                it[icaoName] = planeType.icaoName
                it[manufacturer] = planeType.manufacturer
            }
        }
    }
    
    fun delete(icaoName: String) {
        transaction {
            PlaneTypeTable.deleteWhere {
                PlaneTypeTable.icaoName eq icaoName
            }
        }
    }
}